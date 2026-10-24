import { afterEach, expect, it } from "vitest";
import { formatDataDirInUse } from "@apps/library/bootstrap/config/env.schema-config";
import { cleanup, freePort, localMigrations, MIGRATE, runSync, spawnApp, STACK_FRAME, START_TIMEOUT_MS, statusOf, tempDataDir } from "./support/process";

afterEach(cleanup);

it("db:migrate applies all local migrations to an empty directory, then has nothing to apply", async () => {
  const dir = await tempDataDir();
  const vars = { PERSISTENCE: "pglite", PGLITE_DATA_DIR: dir };

  const first = runSync(MIGRATE, vars);
  expect(first.status).toBe(0);
  expect(first.stdout).toBe(`Applied migrations: ${localMigrations().join(", ")}\n`);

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
  const app = spawnApp({ ...vars, PORT: String(port) });
  expect(await statusOf(app, `http://127.0.0.1:${port}/nope`)).toBe(404);

  const result = runSync(MIGRATE, vars);

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${formatDataDirInUse(dir)}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
}, 3 * START_TIMEOUT_MS);
