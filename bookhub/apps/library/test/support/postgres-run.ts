import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll } from "vitest";
import { z } from "zod";
import { InvalidEnvError } from "@packages/bootstrap";
import { PostgresRunDatabases } from "@packages/persistence-postgres/testing";
import { PERSISTENCE_MIGRATIONS_ROOT } from "@apps/library/bootstrap/config/persistence.constant-tuning";

const MIGRATION_DATABASE_VARIABLE = "MIGRATION_DATABASE_URL";
const RUN_PREFIX = "library_test";
const DATABASE_GRANTS = fileURLToPath(new URL("../../../../infra/postgres/database-grants.sql", import.meta.url));

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

const runEnvSchema = z.object({
  DATABASE_URL: postgresUrl,
  [MIGRATION_DATABASE_VARIABLE]: postgresUrl,
});

export type RunEnv = z.infer<typeof runEnvSchema>;

export function readRunEnv(): RunEnv {
  const parsed = runEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new InvalidEnvError(parsed.error);
  }
  return parsed.data;
}

let opening: Promise<PostgresRunDatabases> | undefined;

export function runDatabases(): Promise<PostgresRunDatabases> {
  opening ??= PostgresRunDatabases.open({
    adminUrl: readRunEnv()[MIGRATION_DATABASE_VARIABLE],
    adminVariable: MIGRATION_DATABASE_VARIABLE,
    prefix: RUN_PREFIX,
    prepareSql: readFileSync(DATABASE_GRANTS, "utf8"),
    migrationsFolder: join(PERSISTENCE_MIGRATIONS_ROOT, "postgres"),
  });
  return opening;
}

export function sameDatabase(url: string, databaseUrl: string): string {
  const parsed = new URL(url);
  parsed.pathname = new URL(databaseUrl).pathname;
  return parsed.toString();
}

const closeHooks: (() => Promise<void>)[] = [];

export function closeBeforeDrop(close: () => Promise<void>): void {
  closeHooks.push(close);
}

afterAll(async () => {
  await Promise.all(closeHooks.splice(0).map((close) => close()));
  const databases = await opening?.catch(() => undefined);
  opening = undefined;
  await databases?.close();
});
