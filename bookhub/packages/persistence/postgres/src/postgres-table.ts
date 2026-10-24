import { and, eq, getTableName } from "drizzle-orm";
import type { InferInsertModel, InferSelectModel, SQL } from "drizzle-orm";
import type { PgColumn, PgInsertValue, PgTable, PgUpdateSetSource } from "drizzle-orm/pg-core";
import { AppErrors, err, ok, ERROR_REASONS } from "@packages/core";
import type { AppError, Result } from "@packages/core";
import type { PostgresDb } from "./postgres-db";
import { postgresRun } from "./postgres-run";

export interface PostgresConstraint<R> {
  violation(record: R): AppError;
}

export type PostgresConstraints<R> = Readonly<Record<string, PostgresConstraint<R>>>;

export interface PostgresGuard<T, R> {
  when(table: T): SQL;
  otherwise(record: R): AppError;
}

export type PostgresIdTable = PgTable & { readonly id: PgColumn };

export type PostgresRow<T extends PostgresIdTable> = InferSelectModel<T> & { id: string };

// The insert row has no columns filled by the database (GENERATED ALWAYS AS IDENTITY); a row that was read also works as an insert row.
export type PostgresInsertRow<T extends PostgresIdTable> = InferInsertModel<T> & { id: string };

// Queries go through current(): inside a block, its transaction; outside a block, the root database.
// drizzle row types do not reduce over the parameter T, so queries are built over the base PgTable, and the row is cast to PostgresRow<T>.
export class PostgresTable<T extends PostgresIdTable> {
  private readonly base: PostgresIdTable;

  constructor(
    private readonly db: PostgresDb,
    private readonly table: T,
    private readonly constraints: PostgresConstraints<PostgresInsertRow<T>>,
  ) {
    this.base = table;
  }

  async insert(record: PostgresInsertRow<T>): Promise<Result<PostgresRow<T>>> {
    const inserted = await postgresRun(
      () => this.db.current().insert(this.base).values(record as PgInsertValue<PostgresIdTable>).returning(),
      record,
      this.constraints,
      this.db.errorDomain,
    );
    if (!inserted.ok) {
      return inserted;
    }
    const [row] = inserted.value as PostgresRow<T>[];
    return row === undefined ? err(this.missing(record.id)) : ok(row);
  }

  // The row is read before the write: after a constraint violation the transaction is aborted and it can no longer be read.
  async update(id: string, patch: Partial<PostgresRow<T>>, guard: PostgresGuard<T, PostgresRow<T>>): Promise<Result<PostgresRow<T>>> {
    const current = await this.find(id);
    if (current === undefined) {
      return err(this.missing(id));
    }
    const updated = await postgresRun(
      () =>
        this.db
          .current()
          .update(this.base)
          .set(patch as PgUpdateSetSource<PostgresIdTable>)
          .where(and(eq(this.base.id, id), guard.when(this.table)))
          .returning(),
      { ...current, ...patch, id },
      this.constraints,
      this.db.errorDomain,
    );
    if (!updated.ok) {
      return updated;
    }
    const [row] = updated.value as PostgresRow<T>[];
    return row === undefined ? err(guard.otherwise(current)) : ok(row);
  }

  private async find(id: string): Promise<PostgresRow<T> | undefined> {
    const found = await this.db.current().select().from(this.base).where(eq(this.base.id, id));
    const [row] = found as PostgresRow<T>[];
    return row;
  }

  private missing(id: string): AppError {
    return AppErrors.internal(`row ${id} of ${getTableName(this.base)} is missing`, {
      reason: ERROR_REASONS.INTERNAL_ERROR,
      domain: this.db.errorDomain,
    });
  }
}
