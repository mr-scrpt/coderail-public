import "reflect-metadata";
import { expect, it } from "vitest";
import { MemoryMigrations } from "../../src/index";

it("migrations pending is empty", async () => {
  const pendingMigrations = new MemoryMigrations();

  expect(await pendingMigrations.pending()).toEqual([]);
});

it("migrations apply applies nothing and leaves pending empty", async () => {
  const applyMigrations = new MemoryMigrations();
  const applied = await applyMigrations.apply();

  expect(applied).toEqual([]);
  expect(await applyMigrations.pending()).toEqual([]);
});
