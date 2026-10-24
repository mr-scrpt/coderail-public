import "reflect-metadata";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { afterEach, expect, it } from "vitest";
import { PgliteDb, PgliteMigrations } from "../../src/index";
import type { PglitePersistenceOptions } from "../../src/index";

const FIXTURE_MIGRATIONS = join(import.meta.dirname, "fixtures", "migrations");
const FIRST_MIGRATION = "20261024000000_rows";
const SECOND_MIGRATION = "20261024000001_rows_note";

const opened: PgliteDb[] = [];
const folders: string[] = [];

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
  await Promise.all(folders.splice(0).map((folder) => rm(folder, { recursive: true, force: true })));
});

function optionsFor(migrationsFolder: string): PglitePersistenceOptions {
  return { errorDomain: "machinery", dataDir: "memory://", migrationsFolder, onLockLost: () => undefined };
}

async function emptyDb(): Promise<PgliteDb> {
  const db = await PgliteDb.open(optionsFor(FIXTURE_MIGRATIONS));
  opened.push(db);
  return db;
}

async function onlyFirstMigration(): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "pglite-migrations-"));
  folders.push(folder);
  await cp(join(FIXTURE_MIGRATIONS, FIRST_MIGRATION), join(folder, FIRST_MIGRATION), { recursive: true });
  return folder;
}

it("migrations pending on an empty base lists every local migration", async () => {
  const pendingMigrations = new PgliteMigrations(await emptyDb(), optionsFor(FIXTURE_MIGRATIONS));

  expect(await pendingMigrations.pending()).toEqual([FIRST_MIGRATION, SECOND_MIGRATION]);
});

it("migrations apply applies every pending migration once", async () => {
  const applyDb = await emptyDb();
  const applyMigrations = new PgliteMigrations(applyDb, optionsFor(FIXTURE_MIGRATIONS));
  const applied = await applyMigrations.apply();
  const columns = await applyDb.root.execute<{ column_name: string }>(
    sql`select column_name from information_schema.columns where table_name = 'rows' order by column_name`,
  );

  expect(applied).toEqual([FIRST_MIGRATION, SECOND_MIGRATION]);
  expect(columns.rows.map((column) => column.column_name)).toEqual(["id", "note"]);
  expect(await applyMigrations.apply()).toEqual([]);
  expect(await applyMigrations.pending()).toEqual([]);
});

it("migrations pending on a base behind lists only the missing migration", async () => {
  const behindDb = await emptyDb();
  await new PgliteMigrations(behindDb, optionsFor(await onlyFirstMigration())).apply();
  const behindMigrations = new PgliteMigrations(behindDb, optionsFor(FIXTURE_MIGRATIONS));

  expect(await behindMigrations.pending()).toEqual([SECOND_MIGRATION]);
  expect(await behindMigrations.apply()).toEqual([SECOND_MIGRATION]);
  expect(await behindMigrations.pending()).toEqual([]);
});
