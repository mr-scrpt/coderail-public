import { Inject, Injectable } from "@nestjs/common";
import { AppErrors, checkPageRequest, err, ok, ERROR_REASONS } from "@packages/core";
import type { AppError, Page, PageRequest, Result } from "@packages/core";
import { decodeOffsetToken, encodeOffsetToken } from "./page-token";

export const MEMORY_STORE = Symbol("MemoryStore");

export const MEMORY_PERSISTENCE_OPTIONS = Symbol("MemoryPersistenceOptions");

export interface MemoryPersistenceOptions {
  readonly errorDomain: string;
}

export interface MemoryConstraint<R> {
  key(record: R): string | null;
  violation(record: R): AppError;
}

export interface MemoryGuard<R> {
  when(record: R): boolean;
  otherwise(record: R): AppError;
}

export type MemoryConstraints<R> = Readonly<Record<string, MemoryConstraint<R>>>;

export type MemorySnapshot = ReadonlyMap<string, ReadonlyMap<string, unknown>>;

export class MemoryTable<R extends { id: string }> {
  constructor(
    private readonly name: string,
    private readonly rows: Map<string, R>,
    private readonly constraints: MemoryConstraints<R>,
    private readonly errorDomain: string,
  ) {}

  get(id: string): R | undefined {
    return this.rows.get(id);
  }

  values(): R[] {
    return Array.from(this.rows.values());
  }

  insert(record: R): Result<R> {
    const violation = this.violation(record, undefined);
    if (violation !== undefined) {
      return err(violation);
    }
    this.rows.set(record.id, record);
    return ok(record);
  }

  // Puts a row by its id over the previous one; constraints are checked against the other rows.
  put(record: R): Result<R> {
    const violation = this.violation(record, record.id);
    if (violation !== undefined) {
      return err(violation);
    }
    this.rows.set(record.id, record);
    return ok(record);
  }

  update(id: string, patch: Partial<R>, guard: MemoryGuard<R>): Result<R> {
    const current = this.rows.get(id);
    if (current === undefined) {
      return err(
        AppErrors.internal(`row ${id} of ${this.name} is missing`, {
          reason: ERROR_REASONS.INTERNAL_ERROR,
          domain: this.errorDomain,
        }),
      );
    }
    if (!guard.when(current)) {
      return err(guard.otherwise(current));
    }
    const next: R = { ...current, ...patch, id };
    const violation = this.violation(next, id);
    if (violation !== undefined) {
      return err(violation);
    }
    this.rows.set(id, next);
    return ok(next);
  }

  remove(id: string): boolean {
    return this.rows.delete(id);
  }

  private violation(record: R, self: string | undefined): AppError | undefined {
    for (const constraint of Object.values(this.constraints)) {
      const key = constraint.key(record);
      if (key === null) {
        continue;
      }
      const taken = this.values().some((row) => row.id !== self && constraint.key(row) === key);
      if (taken) {
        return constraint.violation(record);
      }
    }
    return undefined;
  }
}

@Injectable()
export class MemoryStore {
  private readonly tables = new Map<string, Map<string, unknown>>();

  constructor(@Inject(MEMORY_PERSISTENCE_OPTIONS) private readonly options: MemoryPersistenceOptions) {}

  table<R extends { id: string }>(name: string, constraints: MemoryConstraints<R>): MemoryTable<R> {
    const existing = this.tables.get(name);
    if (existing !== undefined) {
      return new MemoryTable<R>(name, existing as Map<string, R>, constraints, this.options.errorDomain);
    }
    const created = new Map<string, R>();
    this.tables.set(name, created as Map<string, unknown>);
    return new MemoryTable<R>(name, created, constraints, this.options.errorDomain);
  }

  readPage<R, T>(sorted: readonly R[], page: PageRequest, project: (record: R) => T): Result<Page<T>> {
    const checked = checkPageRequest(page, this.options.errorDomain, decodeOffsetToken);
    if (!checked.ok) {
      return checked;
    }
    const offset = checked.value + page.skip;
    const next = offset + page.pageSize;
    return ok({
      items: sorted.slice(offset, next).map((record) => project(record)),
      nextPageToken: next < sorted.length ? encodeOffsetToken(next) : "",
      totalSize: sorted.length,
    });
  }

  snapshot(): MemorySnapshot {
    const saved = new Map<string, ReadonlyMap<string, unknown>>();
    for (const [name, rows] of this.tables) {
      saved.set(name, new Map(rows));
    }
    return saved;
  }

  restore(saved: MemorySnapshot): void {
    for (const [name, rows] of this.tables) {
      rows.clear();
      for (const [id, row] of saved.get(name) ?? []) {
        rows.set(id, row);
      }
    }
  }
}
