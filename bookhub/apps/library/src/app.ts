import "reflect-metadata";
import { ConsoleLogger } from "@nestjs/common";
import type { INestApplication, INestApplicationContext } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { PgliteDataDirInUseError } from "@packages/persistence-pglite";
import { PostgresMigrationsDeniedError, PostgresUnavailableError } from "@packages/persistence-postgres";
import { AppModule, persistenceModule } from "./app.module";
import { formatDatabaseUnavailable, formatDataDirInUse, formatMigrationsDenied } from "./bootstrap/config/env.schema-config";
import type { Env, PersistenceEnv } from "./bootstrap/config/env.schema-config";

// A creation failure is an exception for the caller, not a Nest abort.
// The logger is set explicitly: logger: false of the migrations context turns off the static Nest logger for the whole process.
export async function createApp(env: Env): Promise<INestApplication> {
  return NestFactory.create(AppModule.register(env), { abortOnError: false, logger: new ConsoleLogger() });
}

// Only the technology module from the same map as the app: no HTTP and no domain modules.
export async function createMigrationsContext(env: PersistenceEnv): Promise<INestApplicationContext> {
  return NestFactory.createApplicationContext(persistenceModule(env), { logger: false, abortOnError: false });
}

export function formatPendingMigrations(names: readonly string[]): string {
  return `Pending migrations: ${names.join(", ")} — run db:migrate`;
}

// Text for a known startup failure; undefined means the caller prints the error as is.
export function formatStartupError(error: unknown): string | undefined {
  if (error instanceof PgliteDataDirInUseError) {
    return formatDataDirInUse(error.dataDir);
  }
  if (error instanceof PostgresUnavailableError) {
    return formatDatabaseUnavailable("DATABASE_URL");
  }
  if (error instanceof PostgresMigrationsDeniedError) {
    return formatMigrationsDenied("DATABASE_URL", error.reason);
  }
  return undefined;
}
