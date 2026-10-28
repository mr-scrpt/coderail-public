import { expect, it } from "vitest";
import { failureText } from "@packages/bootstrap";
import { POSTGRES_HOOKS, PostgresMigrationsDeniedError, PostgresUnavailableError } from "../../src/index";

it.each([
  ["database unavailable", new PostgresUnavailableError("ECONNREFUSED"), "database-unavailable.txt"],
  ["migrations denied", new PostgresMigrationsDeniedError("permission denied for database library"), "migrations-denied.txt"],
])("postgres hooks give the text of %s", async (_name, error, snapshot) => {
  await expect(failureText(POSTGRES_HOOKS.onFailure, error)).toMatchFileSnapshot(`./__snapshots__/postgres-hooks/${snapshot}`);
});

it("postgres hooks leave other errors to the next fragment", () => {
  expect(failureText(POSTGRES_HOOKS.onFailure, new Error("ECONNREFUSED"))).toBeUndefined();
});
