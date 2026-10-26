import { and, eq, getTableName } from "drizzle-orm";
import type { InferInsertModel, InferSelectModel, SQL } from "drizzle-orm";
import type { PgColumn, PgInsertValue, PgTable, PgUpdateSetSource } from "drizzle-orm/pg-core";
import { AppErrors, err, ok, ERROR_REASONS } from "@packages/core";
import type { AppError, Result } from "@packages/core";
import type { PgliteDb } from "./pglite-db";
import { pgliteRun } from "./pglite-run";

export interface PgliteConstraint<R> {
  violation(record: R): AppError;
}

export type PgliteConstraints<R> = Readonly<Record<string, PgliteConstraint<R>>>;

export interface PgliteGuard<T, R> {
  when(table: T): SQL;
  otherwise(record: R): AppError;
}

export type PgliteIdTable = PgTable & { readonly id: PgColumn };

export type PgliteRow<T extends PgliteIdTable> = InferSelectModel<T> & { id: string };

export type PgliteInsertRow<T extends PgliteIdTable> = InferInsertModel<T> & { id: string };

export class PgliteTable<T extends PgliteIdTable> {
  private readonly base: PgliteIdTable;

  constructor(
    private readonly db: PgliteDb,
    private readonly table: T,
    private readonly constraints: PgliteConstraints<PgliteInsertRow<T>>,
  ) {
    this.base = table;
  }

  async insert(record: PgliteInsertRow<T>): Promise<Result<PgliteRow<T>>> {
    const inserted = await pgliteRun(
      () => this.db.current().insert(this.base).values(record as PgInsertValue<PgliteIdTable>).returning(),
      record,
      this.constraints,
      this.db.errorDomain,
    );
    if (!inserted.ok) {
      return inserted;
    }
    const [row] = inserted.value as PgliteRow<T>[];
    return row === undefined ? err(this.missing(record.id)) : ok(row);
  }

  async update(id: string, patch: Partial<PgliteRow<T>>, guard: PgliteGuard<T, PgliteRow<T>>): Promise<Result<PgliteRow<T>>> {
    const current = await this.find(id);
    if (current === undefined) {
      return err(this.missing(id));
    }
    const updated = await pgliteRun(
      () =>
        this.db
          .current()
          .update(this.base)
          .set(patch as PgUpdateSetSource<PgliteIdTable>)
          .where(and(eq(this.base.id, id), guard.when(this.table)))
          .returning(),
      { ...current, ...patch, id },
      this.constraints,
      this.db.errorDomain,
    );
    if (!updated.ok) {
      return updated;
    }
    const [row] = updated.value as PgliteRow<T>[];
    return row === undefined ? err(guard.otherwise(current)) : ok(row);
  }

  private async find(id: string): Promise<PgliteRow<T> | undefined> {
    const found = await this.db.current().select().from(this.base).where(eq(this.base.id, id));
    const [row] = found as PgliteRow<T>[];
    return row;
  }

  private missing(id: string): AppError {
    return AppErrors.internal(`row ${id} of ${getTableName(this.base)} is missing`, {
      reason: ERROR_REASONS.INTERNAL_ERROR,
      domain: this.db.errorDomain,
    });
  }
}
