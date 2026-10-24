import { afterEach, expect, it } from "vitest";
import { formatDatabaseUnavailable, formatDataDirInUse, formatMigrationsDenied } from "@apps/library/bootstrap/config/env.schema-config";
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

// The folder is held by a live app: failure with exit code 1 and the lock text, no stack.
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
  expect(result.stderr).toBe(`${formatDataDirInUse(dir)}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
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

// The app role does not create tables: lack of privileges surfaces as a failure, not as applied migrations.
it("db:migrate refuses to apply migrations under the application role", async () => {
  const { appUrl } = await emptyDatabase();

  const result = runSync(MIGRATE, { PERSISTENCE: "postgres", DATABASE_URL: appUrl });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  const database = new URL(appUrl).pathname.slice(1);
  expect(result.stderr).toBe(`${formatMigrationsDenied("DATABASE_URL", `permission denied for database ${database}`)}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
}, START_TIMEOUT_MS);

// Unreachable database gives the same text as main: no address, no password and no stack.
it("db:migrate refuses an unreachable postgres", async () => {
  const result = runSync(MIGRATE, { PERSISTENCE: "postgres", DATABASE_URL: await closedPortUrl() });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${formatDatabaseUnavailable("DATABASE_URL")}\n`);
  expect(result.stderr).not.toContain(CLOSED_PORT_PASSWORD);
}, START_TIMEOUT_MS);
