import "reflect-metadata";
import { Test } from "@nestjs/testing";
import type { TestingModule } from "@nestjs/testing";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";
import { failureText } from "@packages/bootstrap";
import { MIGRATIONS } from "@packages/core";
import type { Migrations } from "@packages/core";
import {
  applyMigrations,
  MIGRATIONS_APPLY_HOOKS,
  MIGRATIONS_CHECK_HOOKS,
  requireAppliedMigrations,
} from "@apps/library/bootstrap/migrations/migrations.hooks-migrations";
import { PendingMigrationsError } from "@apps/library/bootstrap/migrations/pending-migrations.error-migrations";

const NAMES = ["20261024000000_init", "20261025000000_next"];

let migrations: MockProxy<Migrations>;
let app: TestingModule;

beforeEach(async () => {
  migrations = mock<Migrations>();
  app = await Test.createTestingModule({ providers: [{ provide: MIGRATIONS, useValue: migrations }] }).compile();
});

afterEach(async () => {
  await app.close();
  vi.restoreAllMocks();
});

it("migrations check passes when nothing is pending", async () => {
  migrations.pending.mockResolvedValue([]);

  await expect(requireAppliedMigrations(app)).resolves.toBeUndefined();
  expect(migrations.apply).not.toHaveBeenCalled();
});

it("migrations check refuses pending migrations by their names", async () => {
  migrations.pending.mockResolvedValue(NAMES);

  const refused = requireAppliedMigrations(app);

  await expect(refused).rejects.toThrow(PendingMigrationsError);
  await expect(refused).rejects.toMatchObject({ names: NAMES });
  expect(migrations.apply).not.toHaveBeenCalled();
});

it("migrations check runs before start and gives the text of pending migrations", () => {
  const error = new PendingMigrationsError(NAMES);

  expect(MIGRATIONS_CHECK_HOOKS.beforeStart).toEqual([requireAppliedMigrations]);
  expect(failureText(MIGRATIONS_CHECK_HOOKS.onFailure, error)).toBe(error.message);
  expect(failureText(MIGRATIONS_CHECK_HOOKS.onFailure, new Error("other"))).toBeUndefined();
});

it("migrations apply prints the applied names", async () => {
  migrations.apply.mockResolvedValue(NAMES);
  const log = vi.spyOn(console, "log").mockImplementation(() => undefined);

  await applyMigrations(app);

  expect(log).toHaveBeenCalledExactlyOnceWith("Applied migrations: 20261024000000_init, 20261025000000_next");
});

it("migrations apply prints that nothing was pending", async () => {
  migrations.apply.mockResolvedValue([]);
  const log = vi.spyOn(console, "log").mockImplementation(() => undefined);

  await applyMigrations(app);

  expect(log).toHaveBeenCalledExactlyOnceWith("No pending migrations");
});

it("migrations apply is the work of the task", () => {
  expect(MIGRATIONS_APPLY_HOOKS.work).toEqual([applyMigrations]);
});
