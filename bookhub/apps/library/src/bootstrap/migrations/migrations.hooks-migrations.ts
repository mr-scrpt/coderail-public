import type { INestApplicationContext } from "@nestjs/common";
import { defineFailure } from "@packages/bootstrap";
import type { AppHooks } from "@packages/bootstrap";
import { MIGRATIONS } from "@packages/core";
import type { Migrations } from "@packages/core";
import { PendingMigrationsError } from "./pending-migrations.error-migrations";

export async function requireAppliedMigrations(app: INestApplicationContext): Promise<void> {
  const pending = await app.get<Migrations>(MIGRATIONS).pending();
  if (pending.length > 0) {
    throw new PendingMigrationsError(pending);
  }
}

export async function applyMigrations(app: INestApplicationContext): Promise<void> {
  const applied = await app.get<Migrations>(MIGRATIONS).apply();
  console.log(applied.length > 0 ? `Applied migrations: ${applied.join(", ")}` : "No pending migrations");
}

export const MIGRATIONS_CHECK_HOOKS = {
  beforeStart: [requireAppliedMigrations],
  onFailure: [defineFailure(PendingMigrationsError, (error) => error.message)],
} satisfies AppHooks;

export const MIGRATIONS_APPLY_HOOKS = {
  work: [applyMigrations],
} satisfies AppHooks;
