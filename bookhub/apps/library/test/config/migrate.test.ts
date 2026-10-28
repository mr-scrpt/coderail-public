import { afterEach, expect, it } from "vitest";
import { failureText } from "@packages/bootstrap";
import { PgliteDataDirInUseError } from "@packages/persistence-pglite";
import { PostgresMigrationsDeniedError, PostgresUnavailableError } from "@packages/persistence-postgres";
import { MIGRATE_HOOKS } from "@apps/library/app.hooks";
import { CLOSED_PORT_PASSWORD, closedPortUrl, emptyDatabase } from "./support/database";
import { cleanup, freePort, localMigrations, MIGRATE, runSync, spawnApp, STACK_FRAME, START_TIMEOUT_MS, statusOf, tempDataDir } from "./support/process";

afterEach(cleanup);

it("db:migrate applies all local migrations to an empty directory, then has nothing to apply", async () => {
  const dir = await tempDataDir();
  const vars = { PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir };

  const first = runSync(MIGRATE, vars);
  expect(first.status).toBe(0);
  expect(first.stdout).toBe(`Applied migrations: ${localMigrations("pglite").join(", ")}\n`);

  const again = runSync(MIGRATE, vars);
  expect(again.status).toBe(0);
  expect(again.stdout).toBe("No pending migrations\n");
}, 2 * START_TIMEOUT_MS);

it("db:migrate refuses a directory in use by a running app", async () => {
  const dir = await tempDataDir();
  const vars = { PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir };
  expect(runSync(MIGRATE, vars).status).toBe(0);
  const port = await freePort();
  const app = spawnApp({ ...vars, HOST: "127.0.0.1", PORT: String(port) });
  expect(await statusOf(app, `http://127.0.0.1:${port}/nope`)).toBe(404);

  const result = runSync(MIGRATE, vars);

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${failureText(MIGRATE_HOOKS.onFailure, new PgliteDataDirInUseError(dir))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("[Nest]");
}, 3 * START_TIMEOUT_MS);

it("db:migrate applies all local migrations to an empty postgres database under the migration role, then has nothing to apply", async () => {
  const { migrationUrl } = await emptyDatabase();
  const vars = { PERSISTENCE: "postgres", DATABASE_URL: migrationUrl };

  const first = runSync(MIGRATE, vars);
  expect(first.status).toBe(0);
  expect(first.stdout).toBe(`Applied migrations: ${localMigrations("postgres").join(", ")}\n`);

  const again = runSync(MIGRATE, vars);
  expect(again.status).toBe(0);
  expect(again.stdout).toBe("No pending migrations\n");
}, 2 * START_TIMEOUT_MS);

it("db:migrate refuses to apply migrations under the application role", async () => {
  const { appUrl } = await emptyDatabase();

  const result = runSync(MIGRATE, { PERSISTENCE: "postgres", DATABASE_URL: appUrl });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  const database = new URL(appUrl).pathname.slice(1);
  expect(result.stderr).toBe(
    `${failureText(MIGRATE_HOOKS.onFailure, new PostgresMigrationsDeniedError(`permission denied for database ${database}`))}\n`,
  );
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("[Nest]");
}, START_TIMEOUT_MS);

it("db:migrate refuses an unreachable postgres", async () => {
  const result = runSync(MIGRATE, { PERSISTENCE: "postgres", DATABASE_URL: await closedPortUrl() });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${failureText(MIGRATE_HOOKS.onFailure, new PostgresUnavailableError("ECONNREFUSED"))}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("[Nest]");
  expect(result.stderr).not.toContain(CLOSED_PORT_PASSWORD);
}, START_TIMEOUT_MS);
