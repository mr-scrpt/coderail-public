import type { ChildProcess } from "node:child_process";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { afterEach, expect, it } from "vitest";
import { BOOTSTRAP_FAILURES, failureText, InvalidEnvError } from "@packages/bootstrap";
import { PGLITE_LOCK, PgliteDataDirInUseError, PgliteLockLostError } from "@packages/persistence-pglite";
import { PostgresUnavailableError } from "@packages/persistence-postgres";
import { SERVER_HOOKS } from "@apps/library/app.hooks";
import { envSchema } from "@apps/library/bootstrap/config/env.config-schema";
import { PendingMigrationsError } from "@apps/library/bootstrap/migrations/pending-migrations.error-migrations";
import { CLOSED_PORT_PASSWORD, closedPortUrl, emptyDatabase } from "./support/database";
import {
  cleanup,
  exitWithin,
  freePort,
  localMigrations,
  MAIN,
  MIGRATE,
  runSync,
  spawnApp,
  spawnWatchedApp,
  STACK_FRAME,
  START_TIMEOUT_MS,
  statusOf,
  stop,
  tempDataDir,
} from "./support/process";

const LOCK_TAKEOVER_MARGIN_MS = 5_000;
const LOCK_LOST_MARGIN_MS = 3_000;

afterEach(cleanup);

it.each([
  ["missing persistence", { HOST: "127.0.0.1", PORT: "3000" }],
  ["missing host", { PORT: "3000", PERSISTENCE: "memory" }],
  ["invalid port", { HOST: "127.0.0.1", PORT: "abc", PERSISTENCE: "memory" }],
])("main refuses %s before Nest starts", (_name, vars) => {
  const parsed = envSchema.safeParse(vars);
  expect(parsed.success).toBe(false);
  if (parsed.success) return;

  const result = runSync(MAIN, vars);

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${failureText(BOOTSTRAP_FAILURES, new InvalidEnvError(parsed.error))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("Error:");
  expect(result.stderr).not.toContain("[Nest]");
});

it.each(["SIGTERM", "SIGINT"] as const)("main starts with PERSISTENCE=memory and stops on %s with code 0", async (signal) => {
  const port = await freePort();
  const started = spawnApp({ PERSISTENCE: "memory", HOST: "127.0.0.1", PORT: String(port) });

  expect(await statusOf(started, `http://127.0.0.1:${port}/nope`)).toBe(404);

  expect(await stop(started, signal)).toBe(0);
}, 2 * START_TIMEOUT_MS);

async function migratedDataDir(): Promise<string> {
  const dir = await tempDataDir();
  expect(runSync(MIGRATE, { PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir }).status).toBe(0);
  return dir;
}

async function startPglite(dir: string): Promise<{ started: ChildProcess; status: number | undefined }> {
  const port = await freePort();
  const started = spawnApp({ PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir, HOST: "127.0.0.1", PORT: String(port) });
  return { started, status: await statusOf(started, `http://127.0.0.1:${port}/nope`) };
}

it("main refuses pglite with pending migrations before the app starts", async () => {
  const dir = await tempDataDir();

  const result = runSync(MAIN, { PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir, HOST: "127.0.0.1", PORT: "0" });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${failureText(SERVER_HOOKS.onFailure, new PendingMigrationsError(localMigrations("pglite")))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("[Nest]");
}, 2 * START_TIMEOUT_MS);

it("main starts with PERSISTENCE=pglite after db:migrate and releases the directory on SIGTERM", async () => {
  const dir = await migratedDataDir();
  const first = await startPglite(dir);
  expect(first.status).toBe(404);

  expect(await stop(first.started, "SIGTERM")).toBe(0);

  const next = await startPglite(dir);
  expect(next.status).toBe(404);
}, 3 * START_TIMEOUT_MS);

it("main refuses a pglite directory in use by a running app", async () => {
  const dir = await migratedDataDir();
  const first = await startPglite(dir);
  expect(first.status).toBe(404);

  const result = runSync(MAIN, { PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir, HOST: "127.0.0.1", PORT: "0" });

  expect(result.status).toBe(1);
  expect(result.stderr).toBe(`${failureText(SERVER_HOOKS.onFailure, new PgliteDataDirInUseError(dir))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("[Nest]");
}, 3 * START_TIMEOUT_MS);

it("main exits with code 1 when its pglite lock is lost", async () => {
  const dir = await migratedDataDir();
  const port = await freePort();
  const app = spawnWatchedApp({ PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir, HOST: "127.0.0.1", PORT: String(port) });
  expect(await statusOf(app.started, `http://127.0.0.1:${port}/nope`)).toBe(404);

  await rm(`${resolve(dir)}.lock`, { recursive: true });

  expect(await exitWithin(app.started, PGLITE_LOCK.updateMs + LOCK_LOST_MARGIN_MS)).toBe(1);
  expect(app.stderr()).toBe(`${failureText(SERVER_HOOKS.onFailure, new PgliteLockLostError(dir))}\n`);
  expect(app.stderr()).not.toMatch(STACK_FRAME);
  expect(app.stderr()).not.toContain("[Nest]");
}, 3 * START_TIMEOUT_MS);

it("main takes over a pglite directory after its holder was killed", async () => {
  const dir = await migratedDataDir();
  const first = await startPglite(dir);
  expect(first.status).toBe(404);

  await stop(first.started, "SIGKILL");
  const killedAt = Date.now();
  let next = await startPglite(dir);
  while (next.status === undefined) {
    expect(next.started.exitCode).toBe(1);
    next = await startPglite(dir);
  }

  expect(next.status).toBe(404);
  expect(Date.now() - killedAt).toBeLessThan(PGLITE_LOCK.staleMs + LOCK_TAKEOVER_MARGIN_MS);
}, 3 * PGLITE_LOCK.staleMs);

it("main refuses postgres with pending migrations before the app starts", async () => {
  const { appUrl } = await emptyDatabase();

  const result = runSync(MAIN, { PERSISTENCE: "postgres", DATABASE_URL: appUrl, HOST: "127.0.0.1", PORT: "0" });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${failureText(SERVER_HOOKS.onFailure, new PendingMigrationsError(localMigrations("postgres")))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("[Nest]");
}, 2 * START_TIMEOUT_MS);

it("main starts with PERSISTENCE=postgres after db:migrate and stops on SIGTERM", async () => {
  const { migrationUrl, appUrl } = await emptyDatabase();
  expect(runSync(MIGRATE, { PERSISTENCE: "postgres", DATABASE_URL: migrationUrl }).status).toBe(0);
  const port = await freePort();
  const started = spawnApp({ PERSISTENCE: "postgres", DATABASE_URL: appUrl, HOST: "127.0.0.1", PORT: String(port) });

  expect(await statusOf(started, `http://127.0.0.1:${port}/nope`)).toBe(404);

  expect(await stop(started, "SIGTERM")).toBe(0);
}, 3 * START_TIMEOUT_MS);

it("main refuses an unreachable postgres before the app starts", async () => {
  const result = runSync(MAIN, { PERSISTENCE: "postgres", DATABASE_URL: await closedPortUrl(), HOST: "127.0.0.1", PORT: "0" });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${failureText(SERVER_HOOKS.onFailure, new PostgresUnavailableError("ECONNREFUSED"))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("[Nest]");
  expect(result.stderr).not.toContain(CLOSED_PORT_PASSWORD);
}, START_TIMEOUT_MS);
