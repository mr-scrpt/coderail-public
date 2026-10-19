import { Injectable } from "@nestjs/common";
import { AppErrors } from "../../../kernel/app-error";
import type { AppError } from "../../../kernel/app-error";
import { err, ok } from "../../../kernel/app-result";
import type { Result } from "../../../kernel/app-result";
import { APP_ERROR_DOMAIN, ERROR_REASONS } from "../../../kernel/error-reasons";

export const MEMORY_STORE = Symbol("MemoryStore");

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

  update(id: string, patch: Partial<R>, guard: MemoryGuard<R>): Result<R> {
    const current = this.rows.get(id);
    if (current === undefined) {
      return err(
        AppErrors.internal(`row ${id} of ${this.name} is missing`, {
          reason: ERROR_REASONS.INTERNAL_ERROR,
          domain: APP_ERROR_DOMAIN,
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

  table<R extends { id: string }>(name: string, constraints: MemoryConstraints<R>): MemoryTable<R> {
    const existing = this.tables.get(name);
    if (existing !== undefined) {
      return new MemoryTable<R>(name, existing as Map<string, R>, constraints);
    }
    const created = new Map<string, R>();
    this.tables.set(name, created as Map<string, unknown>);
    return new MemoryTable<R>(name, created, constraints);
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
