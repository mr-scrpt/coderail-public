import "reflect-metadata";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { PostgresDb, PostgresMigrations } from "../../src/index";
import type { PostgresPersistenceOptions } from "../../src/index";
import type { PostgresRunDatabases } from "../../src/testing/index";
import { FIXTURE_MIGRATIONS, migrationDatabaseUrl, openRunDatabases } from "./support/database";

const FIRST_MIGRATION = "20261024000000_rows";
const SECOND_MIGRATION = "20261024000001_rows_note";

let databases: PostgresRunDatabases;
const opened: PostgresDb[] = [];
const folders: string[] = [];

beforeAll(async () => {
  databases = await openRunDatabases();
});

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
  await Promise.all(folders.splice(0).map((folder) => rm(folder, { recursive: true, force: true })));
});

afterAll(async () => {
  await databases.close();
});

function optionsFor(databaseUrl: string, migrationsFolder: string): PostgresPersistenceOptions {
  return { errorDomain: "machinery", databaseUrl, migrationsFolder };
}

async function emptyUrl(): Promise<string> {
  return databases.empty(migrationDatabaseUrl());
}

async function openDb(databaseUrl: string): Promise<PostgresDb> {
  const db = await PostgresDb.open(optionsFor(databaseUrl, FIXTURE_MIGRATIONS));
  opened.push(db);
  return db;
}

async function onlyFirstMigration(): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "postgres-migrations-"));
  folders.push(folder);
  await cp(join(FIXTURE_MIGRATIONS, FIRST_MIGRATION), join(folder, FIRST_MIGRATION), { recursive: true });
  return folder;
}

async function journalNames(db: PostgresDb): Promise<string[]> {
  const journal = await db.root.execute<{ name: string }>(sql`select name from drizzle.__drizzle_migrations order by id`);
  return journal.rows.map((entry) => entry.name);
}

it("migrations pending on an empty base lists every local migration", async () => {
  const pendingUrl = await emptyUrl();
  const pendingMigrations = new PostgresMigrations(await openDb(pendingUrl), optionsFor(pendingUrl, FIXTURE_MIGRATIONS));

  expect(await pendingMigrations.pending()).toEqual([FIRST_MIGRATION, SECOND_MIGRATION]);
});

it("migrations apply applies every pending migration once", async () => {
  const applyUrl = await emptyUrl();
  const applyDb = await openDb(applyUrl);
  const applyMigrations = new PostgresMigrations(applyDb, optionsFor(applyUrl, FIXTURE_MIGRATIONS));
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
  const behindUrl = await emptyUrl();
  const behindDb = await openDb(behindUrl);
  await new PostgresMigrations(behindDb, optionsFor(behindUrl, await onlyFirstMigration())).apply();
  const behindMigrations = new PostgresMigrations(behindDb, optionsFor(behindUrl, FIXTURE_MIGRATIONS));

  expect(await behindMigrations.pending()).toEqual([SECOND_MIGRATION]);
  expect(await behindMigrations.apply()).toEqual([SECOND_MIGRATION]);
  expect(await behindMigrations.pending()).toEqual([]);
});

it("migrations two concurrent applies apply every migration once", async () => {
  const racedUrl = await emptyUrl();
  const racedDb = await openDb(racedUrl);
  const first = new PostgresMigrations(racedDb, optionsFor(racedUrl, FIXTURE_MIGRATIONS));
  const second = new PostgresMigrations(await openDb(racedUrl), optionsFor(racedUrl, FIXTURE_MIGRATIONS));
  const outcomes = await Promise.all([first.apply(), second.apply()]);

  expect(outcomes).toContainEqual([FIRST_MIGRATION, SECOND_MIGRATION]);
  expect(outcomes).toContainEqual([]);
  expect(await journalNames(racedDb)).toEqual([FIRST_MIGRATION, SECOND_MIGRATION]);
});

it("migrations clone of the run template is already migrated", async () => {
  const cloneUrl = await databases.clone(migrationDatabaseUrl());
  const cloneMigrations = new PostgresMigrations(await openDb(cloneUrl), optionsFor(cloneUrl, FIXTURE_MIGRATIONS));

  expect(await cloneMigrations.pending()).toEqual([]);
});
