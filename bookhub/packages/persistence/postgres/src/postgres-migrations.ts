import { Inject, Injectable } from "@nestjs/common";
import { sql } from "drizzle-orm";
import { DrizzleQueryError } from "drizzle-orm/errors";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Migrations } from "@packages/core";
import { POSTGRES_DB, POSTGRES_PERSISTENCE_OPTIONS } from "./postgres-db";
import type { PostgresDb, PostgresExecutor, PostgresPersistenceOptions, PostgresRoot } from "./postgres-db";

// The session lock key shared by all processes that apply migrations to one database; no other code of the package takes it.
const MIGRATION_LOCK_KEY = 2_026_102_400_001;
// SQLSTATE insufficient_privilege: the role has no right to create objects.
const INSUFFICIENT_PRIVILEGE = "42501";

// Migrations are applied by a role without the right to create objects, for example the application role instead of the migrations role.
// The server text names only the object (permission denied for database …): it has no address or password; cause is not stored.
export class PostgresMigrationsDeniedError extends Error {
  constructor(readonly reason: string) {
    super(`Postgres refused migrations: ${reason}`);
    this.name = "PostgresMigrationsDeniedError";
  }
}

// drizzle-kit migrations are applied by the drizzle-orm migrator: drizzle-kit migrate would read its own config and environment itself.
// Concurrent runs go one at a time under pg_advisory_lock, and pending is recomputed under it (Nomulus db/README.md:360-370).
@Injectable()
export class PostgresMigrations implements Migrations {
  constructor(
    @Inject(POSTGRES_DB) private readonly db: PostgresDb,
    @Inject(POSTGRES_PERSISTENCE_OPTIONS) private readonly options: PostgresPersistenceOptions,
  ) {}

  pending(): Promise<readonly string[]> {
    return this.pendingIn(this.db.current());
  }

  async apply(): Promise<readonly string[]> {
    return this.db.dedicated(async (client) => {
      const locked: PostgresRoot = drizzle({ client });
      await locked.execute(sql`select pg_advisory_lock(${MIGRATION_LOCK_KEY}::bigint)`);
      try {
        const pending = await this.pendingIn(locked);
        if (pending.length > 0) {
          await migrate(locked, { migrationsFolder: this.options.migrationsFolder }).catch(refuseDenied);
        }
        return pending;
      } finally {
        await locked.execute(sql`select pg_advisory_unlock(${MIGRATION_LOCK_KEY}::bigint)`);
      }
    });
  }

  private async pendingIn(executor: PostgresExecutor): Promise<readonly string[]> {
    const local = readMigrationFiles({ migrationsFolder: this.options.migrationsFolder }).map((file) => file.name);
    const applied = await appliedNames(executor);
    return local.filter((name) => !applied.has(name));
  }
}

// On an empty database the migrator journal does not exist yet: all local migrations are waiting to be applied.
async function appliedNames(executor: PostgresExecutor): Promise<ReadonlySet<string>> {
  const journal = await executor.execute<{ journal: string | null }>(
    sql`select to_regclass('drizzle.__drizzle_migrations')::text as journal`,
  );
  if (journal.rows[0]?.journal == null) {
    return new Set();
  }
  const applied = await executor.execute<{ name: string | null }>(sql`select name from drizzle.__drizzle_migrations`);
  return new Set(applied.rows.flatMap((row) => (row.name === null ? [] : [row.name])));
}

function refuseDenied(error: unknown): never {
  const cause = error instanceof DrizzleQueryError ? error.cause : undefined;
  if (cause instanceof Error && (cause as { code?: unknown }).code === INSUFFICIENT_PRIVILEGE) {
    throw new PostgresMigrationsDeniedError(cause.message);
  }
  throw error;
}
