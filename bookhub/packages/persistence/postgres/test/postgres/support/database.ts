import { join } from "node:path";
import { PostgresRunDatabases } from "../../../src/testing/index";

export const MIGRATION_DATABASE_VARIABLE = "MIGRATION_DATABASE_URL";
export const FIXTURE_MIGRATIONS = join(import.meta.dirname, "..", "fixtures", "migrations");
const RUN_PREFIX = "persistence_postgres_test";

// Without an address the checks fail rather than being skipped: a skip would look like a green run without a database.
export function migrationDatabaseUrl(): string {
  const url = process.env[MIGRATION_DATABASE_VARIABLE];
  if (url === undefined || url === "") {
    throw new Error(`${MIGRATION_DATABASE_VARIABLE} is not set — set it in bookhub/.env.native`);
  }
  return url;
}

export function openRunDatabases(): Promise<PostgresRunDatabases> {
  return PostgresRunDatabases.open({
    adminUrl: migrationDatabaseUrl(),
    adminVariable: MIGRATION_DATABASE_VARIABLE,
    prefix: RUN_PREFIX,
    prepareSql: "",
    migrationsFolder: FIXTURE_MIGRATIONS,
  });
}
