import type { ChildProcess } from "node:child_process";
import { afterEach, expect, it } from "vitest";
import { PGLITE_LOCK } from "@packages/persistence-pglite";
import { formatPendingMigrations } from "@apps/library/app";
import { envSchema, formatDatabaseUnavailable, formatDataDirInUse, formatEnvError } from "@apps/library/bootstrap/config/env.schema-config";
import { CLOSED_PORT_PASSWORD, closedPortUrl, emptyDatabase } from "./support/database";
import {
  cleanup,
  freePort,
  localMigrations,
  MAIN,
  MIGRATE,
  runSync,
  spawnApp,
  STACK_FRAME,
  START_TIMEOUT_MS,
  statusOf,
  stop,
  tempDataDir,
} from "./support/process";

// Margin beyond the lock threshold: starting node and bringing up the app after the folder has been taken over.
const LOCK_TAKEOVER_MARGIN_MS = 5_000;

afterEach(cleanup);

// Configuration failure happens before Nest starts: exit code 1, stderr has only the schema text, no stack and no JSON.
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
  expect(result.stderr).toBe(`${formatEnvError(parsed.error)}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("Error:");
});

it("main starts with PERSISTENCE=memory and stops on SIGTERM", async () => {
  const port = await freePort();
  const started = spawnApp({ PERSISTENCE: "memory", HOST: "127.0.0.1", PORT: String(port) });

  expect(await statusOf(started, `http://127.0.0.1:${port}/nope`)).toBe(404);

  expect(await stop(started, "SIGTERM")).toBe(0);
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

// Lagging database means a failure before NestFactory.create: exit code 1, stderr has only the list of migrations, no stack.
it("main refuses pglite with pending migrations before the app starts", async () => {
  const dir = await tempDataDir();

  const result = runSync(MAIN, { PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir, HOST: "127.0.0.1", PORT: "0" });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${formatPendingMigrations(localMigrations("pglite"))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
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
  expect(result.stderr).toBe(`${formatDataDirInUse(dir)}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
}, 3 * START_TIMEOUT_MS);

// After kill -9 nobody releases the lock: the next start takes over the folder once it is older than the threshold.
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

// Lagging postgres database gives the same failure as pglite: exit code 1, stderr has only the list of migrations, no stack.
it("main refuses postgres with pending migrations before the app starts", async () => {
  const { appUrl } = await emptyDatabase();

  const result = runSync(MAIN, { PERSISTENCE: "postgres", DATABASE_URL: appUrl, HOST: "127.0.0.1", PORT: "0" });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${formatPendingMigrations(localMigrations("postgres"))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
}, 2 * START_TIMEOUT_MS);

// Migrations run under the migrations role, the app under the app role, as in compose.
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
  expect(result.stderr).toBe(`${formatDatabaseUnavailable("DATABASE_URL")}\n`);
  expect(result.stderr).not.toContain(CLOSED_PORT_PASSWORD);
}, START_TIMEOUT_MS);
