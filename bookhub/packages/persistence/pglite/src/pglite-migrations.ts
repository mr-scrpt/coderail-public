import { Inject, Injectable } from "@nestjs/common";
import { sql } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { Migrations } from "@packages/core";
import { PGLITE_DB, PGLITE_PERSISTENCE_OPTIONS } from "./pglite-db";
import type { PgliteDb, PglitePersistenceOptions } from "./pglite-db";

// drizzle-kit migrations are applied by the drizzle-orm migrator: drizzle-kit migrate would read its own config and environment itself.
@Injectable()
export class PgliteMigrations implements Migrations {
  constructor(
    @Inject(PGLITE_DB) private readonly db: PgliteDb,
    @Inject(PGLITE_PERSISTENCE_OPTIONS) private readonly options: PglitePersistenceOptions,
  ) {}

  async pending(): Promise<readonly string[]> {
    const local = readMigrationFiles({ migrationsFolder: this.options.migrationsFolder }).map((file) => file.name);
    const applied = await this.appliedNames();
    return local.filter((name) => !applied.has(name));
  }

  async apply(): Promise<readonly string[]> {
    const pending = await this.pending();
    if (pending.length > 0) {
      await migrate(this.db.root, { migrationsFolder: this.options.migrationsFolder });
    }
    return pending;
  }

  // On an empty database the migrator journal does not exist yet: all local migrations are waiting to be applied.
  private async appliedNames(): Promise<ReadonlySet<string>> {
    const executor = this.db.current();
    const journal = await executor.execute<{ journal: string | null }>(
      sql`select to_regclass('drizzle.__drizzle_migrations')::text as journal`,
    );
    if (journal.rows[0]?.journal == null) {
      return new Set();
    }
    const applied = await executor.execute<{ name: string | null }>(sql`select name from drizzle.__drizzle_migrations`);
    return new Set(applied.rows.flatMap((row) => (row.name === null ? [] : [row.name])));
  }
}
