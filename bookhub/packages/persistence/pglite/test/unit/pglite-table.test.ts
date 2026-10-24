import "reflect-metadata";
import { eq, sql } from "drizzle-orm";
import { pgTable, text, uuid } from "drizzle-orm/pg-core";
import { afterEach, expect, it } from "vitest";
import { AppErrors } from "@packages/core";
import { PgliteDb, PgliteTransaction } from "../../src/index";
import type { PgliteConstraints, PgliteGuard, PglitePersistenceOptions, PgliteRow, PgliteTable } from "../../src/index";
import { pgliteRun } from "../../src/pglite-run";

const MACHINERY_DOMAIN = "machinery";
const MACHINERY_OPTIONS: PglitePersistenceOptions = {
  errorDomain: MACHINERY_DOMAIN,
  dataDir: "memory://",
  migrationsFolder: "unused",
  onLockLost: () => undefined,
};

const R1 = "00000000-0000-4000-8000-000000000001";
const R2 = "00000000-0000-4000-8000-000000000002";
const R3 = "00000000-0000-4000-8000-000000000003";
const R4 = "00000000-0000-4000-8000-000000000004";
const R9 = "00000000-0000-4000-8000-000000000009";

const rows = pgTable("rows", {
  id: uuid("id").primaryKey(),
  grp: text("grp").notNull(),
  state: text("state").$type<"OPEN" | "CLOSED">().notNull(),
});

type Row = PgliteRow<typeof rows>;

const ROW_PKEY = {
  violation: (row: Row) =>
    AppErrors.alreadyExists(`row ${row.id} already exists`, { reason: "ROW_ALREADY_EXISTS", domain: MACHINERY_DOMAIN }),
};

const ROW_CONSTRAINTS = {
  rows_pkey: ROW_PKEY,
  rows_one_open_per_group: {
    violation: (row) =>
      AppErrors.failedPrecondition(`group ${row.grp} already has an open row`, {
        reason: "GROUP_ALREADY_OPEN",
        domain: MACHINERY_DOMAIN,
      }),
  },
} as const satisfies PgliteConstraints<Row>;

const OPEN_GUARD: PgliteGuard<typeof rows, Row> = {
  when: (table) => eq(table.state, "OPEN"),
  otherwise: (row) =>
    AppErrors.failedPrecondition(`row ${row.id} is not open`, { reason: "ROW_NOT_OPEN", domain: MACHINERY_DOMAIN }),
};

const opened: PgliteDb[] = [];

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
});

async function machineryDb(): Promise<PgliteDb> {
  const db = await PgliteDb.open(MACHINERY_OPTIONS);
  opened.push(db);
  await db.root.execute(sql`create table rows (id uuid primary key, grp text not null, state text not null)`);
  await db.root.execute(sql`create unique index rows_one_open_per_group on rows (grp) where state = 'OPEN'`);
  return db;
}

function row(id: string, grp: string, state: Row["state"]): Row {
  return { id, grp, state };
}

async function rowsOf(constraints: PgliteConstraints<Row> = ROW_CONSTRAINTS): Promise<[PgliteDb, PgliteTable<typeof rows>]> {
  const db = await machineryDb();
  return [db, db.table(rows, constraints)];
}

async function stored(db: PgliteDb): Promise<Row[]> {
  return db.root.select().from(rows).orderBy(rows.id);
}

it("table insert ok", async () => {
  const [db, inserting] = await rowsOf();
  const inserted = await inserting.insert(row(R1, "g1", "OPEN"));

  expect(inserted).toEqual({ ok: true, value: row(R1, "g1", "OPEN") });
  expect(await stored(db)).toEqual([row(R1, "g1", "OPEN")]);
});

it("table insert same key refused", async () => {
  const [db, repeating] = await rowsOf();
  await repeating.insert(row(R1, "g1", "OPEN"));
  const repeated = await repeating.insert(row(R1, "g2", "CLOSED"));

  expect(repeated).toMatchObject({ ok: false, error: { reason: "ROW_ALREADY_EXISTS" } });
  expect(await stored(db)).toEqual([row(R1, "g1", "OPEN")]);
});

it("table partial key refuses only matching rows", async () => {
  const [db, partial] = await rowsOf();
  const open = await partial.insert(row(R1, "g1", "OPEN"));
  const closed = await partial.insert(row(R2, "g1", "CLOSED"));
  const secondOpen = await partial.insert(row(R3, "g1", "OPEN"));
  const otherGroup = await partial.insert(row(R4, "g2", "OPEN"));

  expect(open.ok).toBe(true);
  expect(closed.ok).toBe(true);
  expect(secondOpen).toMatchObject({ ok: false, error: { reason: "GROUP_ALREADY_OPEN" } });
  expect(otherGroup.ok).toBe(true);
  expect((await stored(db)).map((seen) => seen.id)).toEqual([R1, R2, R4]);
});

it("table update writes and returns the new row", async () => {
  const [db, updating] = await rowsOf();
  await updating.insert(row(R1, "g1", "OPEN"));
  const updated = await updating.update(R1, { state: "CLOSED" }, OPEN_GUARD);

  expect(updated).toEqual({ ok: true, value: row(R1, "g1", "CLOSED") });
  expect(await stored(db)).toEqual([row(R1, "g1", "CLOSED")]);
});

it("table update refused by guard", async () => {
  const [db, guarded] = await rowsOf();
  await guarded.insert(row(R1, "g1", "CLOSED"));
  const refused = await guarded.update(R1, { grp: "g2" }, OPEN_GUARD);

  expect(refused).toMatchObject({ ok: false, error: { reason: "ROW_NOT_OPEN", message: `row ${R1} is not open` } });
  expect(await stored(db)).toEqual([row(R1, "g1", "CLOSED")]);
});

it("table update checks constraints without itself", async () => {
  const [db, constrained] = await rowsOf();
  await constrained.insert(row(R1, "g1", "OPEN"));
  await constrained.insert(row(R2, "g2", "OPEN"));
  const itself = await constrained.update(R1, { grp: "g1" }, OPEN_GUARD);
  const clash = await constrained.update(R2, { grp: "g1" }, OPEN_GUARD);

  expect(itself.ok).toBe(true);
  expect(clash).toMatchObject({
    ok: false,
    error: { reason: "GROUP_ALREADY_OPEN", message: "group g1 already has an open row" },
  });
  expect(await stored(db)).toEqual([row(R1, "g1", "OPEN"), row(R2, "g2", "OPEN")]);
});

it("table update clash inside a block declares the violation and rolls the block back", async () => {
  const [db, blocked] = await rowsOf();
  await blocked.insert(row(R1, "g1", "OPEN"));
  await blocked.insert(row(R2, "g2", "OPEN"));
  const refused = await new PgliteTransaction(db).write(async () => {
    const third = await blocked.insert(row(R3, "g3", "OPEN"));
    return third.ok ? blocked.update(R2, { grp: "g1" }, OPEN_GUARD) : third;
  });

  expect(refused).toMatchObject({ ok: false, error: { reason: "GROUP_ALREADY_OPEN", message: "group g1 already has an open row" } });
  expect(await stored(db)).toEqual([row(R1, "g1", "OPEN"), row(R2, "g2", "OPEN")]);
});

it("table update of a missing row is internal", async () => {
  const [, missing] = await rowsOf();
  const refused = await missing.update(R9, { state: "CLOSED" }, OPEN_GUARD);

  expect(refused).toMatchObject({
    ok: false,
    error: { code: "INTERNAL", reason: "INTERNAL_ERROR", domain: MACHINERY_DOMAIN, message: `row ${R9} of rows is missing` },
  });
});

it("table violation of an undeclared constraint is internal", async () => {
  const [db, undeclared] = await rowsOf({ rows_pkey: ROW_PKEY });
  await undeclared.insert(row(R1, "g1", "OPEN"));
  const refused = await undeclared.insert(row(R2, "g1", "OPEN"));

  expect(refused).toMatchObject({
    ok: false,
    error: { code: "INTERNAL", reason: "INTERNAL_ERROR", domain: MACHINERY_DOMAIN },
  });
  expect(await stored(db)).toEqual([row(R1, "g1", "OPEN")]);
});

it("run rethrows an error it cannot translate", async () => {
  const db = await machineryDb();
  const syntax = pgliteRun(() => db.root.execute(sql`selec 1`), row(R1, "g1", "OPEN"), ROW_CONSTRAINTS, MACHINERY_DOMAIN);
  const notNull = pgliteRun(
    () => db.root.execute(sql`insert into rows (id, grp, state) values (${R1}, null, 'OPEN')`),
    row(R1, "g1", "OPEN"),
    ROW_CONSTRAINTS,
    MACHINERY_DOMAIN,
  );

  await expect(syntax).rejects.toThrow();
  await expect(notNull).rejects.toThrow();
});
