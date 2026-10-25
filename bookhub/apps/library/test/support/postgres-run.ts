import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll } from "vitest";
import { z } from "zod";
import { PostgresRunDatabases } from "@packages/persistence-postgres/testing";
import { formatEnvError } from "@apps/library/bootstrap/config/env.schema-config";
import { PERSISTENCE_MIGRATIONS } from "@apps/library/bootstrap/config/persistence.constant-tuning";

const MIGRATION_DATABASE_VARIABLE = "MIGRATION_DATABASE_URL";
const RUN_PREFIX = "library_test";
// The same grants file that the compose init script runs: run databases get the same role privileges as the library database.
const DATABASE_GRANTS = fileURLToPath(new URL("../../../../infra/postgres/database-grants.sql", import.meta.url));

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

// Both addresses come from bookhub/.env.native via Nx; no defaults: without an address the run fails instead of being skipped.
const runEnvSchema = z.object({
  DATABASE_URL: postgresUrl,
  [MIGRATION_DATABASE_VARIABLE]: postgresUrl,
});

export type RunEnv = z.infer<typeof runEnvSchema>;

export function readRunEnv(): RunEnv {
  const parsed = runEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(formatEnvError(parsed.error));
  }
  return parsed.data;
}

let opening: Promise<PostgresRunDatabases> | undefined;

// Run databases are opened on the first request in a test file: memory and pglite do not touch databases.
// vitest isolates the modules of each file, so the template with migrations is one per file, and the afterAll of the file removes it.
export function runDatabases(): Promise<PostgresRunDatabases> {
  opening ??= PostgresRunDatabases.open({
    adminUrl: readRunEnv()[MIGRATION_DATABASE_VARIABLE],
    adminVariable: MIGRATION_DATABASE_VARIABLE,
    prefix: RUN_PREFIX,
    prepareSql: readFileSync(DATABASE_GRANTS, "utf8"),
    migrationsFolder: PERSISTENCE_MIGRATIONS.postgres,
  });
  return opening;
}

// The same address under another role: the database name is taken from the run database address.
export function sameDatabase(url: string, databaseUrl: string): string {
  const parsed = new URL(url);
  parsed.pathname = new URL(databaseUrl).pathname;
  return parsed.toString();
}

const closeHooks: (() => Promise<void>)[] = [];

// Connections to the run databases are closed before the databases are dropped.
export function closeBeforeDrop(close: () => Promise<void>): void {
  closeHooks.push(close);
}

afterAll(async () => {
  await Promise.all(closeHooks.splice(0).map((close) => close()));
  // The open failure has already been shown by the test that asked for the database; there is nothing to clean up then.
  const databases = await opening?.catch(() => undefined);
  opening = undefined;
  await databases?.close();
});
