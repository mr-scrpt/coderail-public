import "reflect-metadata";
import { asc, count } from "drizzle-orm";
import { pgTable, text } from "drizzle-orm/pg-core";
import { afterEach, expect, it } from "vitest";
import type { PageRequest } from "@packages/core";
import { PgliteDb } from "../../src/index";
import type { PglitePageRead, PglitePersistenceOptions } from "../../src/index";

const MACHINERY_DOMAIN = "machinery";
const MACHINERY_OPTIONS: PglitePersistenceOptions = {
  errorDomain: MACHINERY_DOMAIN,
  dataDir: "memory://",
  migrationsFolder: "unused",
  onLockLost: () => undefined,
};
const IDS = ["a", "b", "c", "d", "e"];
// The same offset token 2 that encodeOffsetToken of the memory package gives.
const OFFSET_2_TOKEN = "eyJ2IjoxLCJvZmZzZXQiOjJ9";
const FOREIGN_TOKEN = "not-a-token";

const items = pgTable("items", { id: text("id").primaryKey() });

const opened: PgliteDb[] = [];

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
});

async function filledDb(): Promise<PgliteDb> {
  const db = await PgliteDb.open(MACHINERY_OPTIONS);
  opened.push(db);
  await db.root.execute("create table items (id text primary key)");
  await db.root.insert(items).values(IDS.map((id) => ({ id })));
  return db;
}

function itemsRead(db: PgliteDb): PglitePageRead<{ id: string }> {
  return {
    count: async () => {
      const [counted] = await db.current().select({ total: count() }).from(items);
      return counted?.total ?? 0;
    },
    rows: (limit, offset) => db.current().select().from(items).orderBy(asc(items.id)).limit(limit).offset(offset),
  };
}

function readPage(db: PgliteDb, page: PageRequest) {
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
