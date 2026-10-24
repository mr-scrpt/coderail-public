import "reflect-metadata";
import { asc, count } from "drizzle-orm";
import { pgTable, text } from "drizzle-orm/pg-core";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import type { PageRequest } from "@packages/core";
import { PostgresDb } from "../../src/index";
import type { PostgresPageRead } from "../../src/index";
import type { PostgresRunDatabases } from "../../src/testing/index";
import { migrationDatabaseUrl, openRunDatabases } from "./support/database";

const MACHINERY_DOMAIN = "machinery";
const IDS = ["a", "b", "c", "d", "e"];
// The same offset token 2 that encodeOffsetToken of the memory package gives.
const OFFSET_2_TOKEN = "eyJ2IjoxLCJvZmZzZXQiOjJ9";
const FOREIGN_TOKEN = "not-a-token";

const items = pgTable("items", { id: text("id").primaryKey() });

let databases: PostgresRunDatabases;
let filledUrl: string;
const opened: PostgresDb[] = [];

// A clone of the run template, one per file: the cases only read, and each DROP DATABASE waits for a server checkpoint.
beforeAll(async () => {
  databases = await openRunDatabases();
  filledUrl = await databases.clone(migrationDatabaseUrl());
  const db = await filledDb();
  await db.root.execute("create table items (id text primary key)");
  await db.root.insert(items).values(IDS.map((id) => ({ id })));
  await db.close();
});

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
});

afterAll(async () => {
  await databases.close();
});

async function filledDb(): Promise<PostgresDb> {
  const db = await PostgresDb.open({ errorDomain: MACHINERY_DOMAIN, databaseUrl: filledUrl, migrationsFolder: "unused" });
  opened.push(db);
  return db;
}

function itemsRead(db: PostgresDb): PostgresPageRead<{ id: string }> {
  return {
    count: async () => {
      const [counted] = await db.current().select({ total: count() }).from(items);
      return counted?.total ?? 0;
    },
    rows: (limit, offset) => db.current().select().from(items).orderBy(asc(items.id)).limit(limit).offset(offset),
  };
}

function readPage(db: PostgresDb, page: PageRequest) {
  return db.readPage(page, itemsRead(db), (item) => item.id.toUpperCase());
}

it("page first gives items and a token", async () => {
  const db = await filledDb();
  const first = await readPage(db, { pageSize: 2, pageToken: "", skip: 0 });

  expect(first).toEqual({ ok: true, value: { items: ["A", "B"], nextPageToken: OFFSET_2_TOKEN, totalSize: 5 } });
});

it("page next follows the token", async () => {
  const db = await filledDb();
  const next = await readPage(db, { pageSize: 2, pageToken: OFFSET_2_TOKEN, skip: 0 });

  expect(next).toMatchObject({ ok: true, value: { items: ["C", "D"], totalSize: 5 } });
});

it("page skip moves past the cursor", async () => {
  const db = await filledDb();
  const skipped = await readPage(db, { pageSize: 2, pageToken: "", skip: 1 });

  expect(skipped).toMatchObject({ ok: true, value: { items: ["B", "C"] } });
});

it("page end gives an empty token", async () => {
  const db = await filledDb();
  const last = await readPage(db, { pageSize: 2, pageToken: OFFSET_2_TOKEN, skip: 1 });

  expect(last).toEqual({ ok: true, value: { items: ["D", "E"], nextPageToken: "", totalSize: 5 } });
});

it("page foreign token refused", async () => {
  const db = await filledDb();
  const refused = await readPage(db, { pageSize: 2, pageToken: FOREIGN_TOKEN, skip: 0 });

  expect(refused).toMatchObject({
    ok: false,
    error: {
      reason: "PAGE_REQUEST_INVALID",
      domain: MACHINERY_DOMAIN,
      fieldViolations: [{ field: "pageToken", reason: "PAGE_TOKEN_INVALID" }],
    },
  });
});

it("page size out of bounds refused", async () => {
  const db = await filledDb();
  const zero = await readPage(db, { pageSize: 0, pageToken: "", skip: 0 });
  const huge = await readPage(db, { pageSize: 10_000, pageToken: "", skip: 0 });

  for (const refused of [zero, huge]) {
    expect(refused).toMatchObject({
      ok: false,
      error: { reason: "PAGE_REQUEST_INVALID", fieldViolations: [{ field: "pageSize" }] },
    });
  }
});
