import "reflect-metadata";
import { eq, sql } from "drizzle-orm";
import { pgTable, text, uuid } from "drizzle-orm/pg-core";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { AppErrors } from "@packages/core";
import { PostgresDb, PostgresUnavailableError } from "../../src/index";
import type { PostgresConstraints, PostgresGuard, PostgresPersistenceOptions, PostgresRow, PostgresTable } from "../../src/index";
import { postgresRun } from "../../src/postgres-run";
import { PostgresRunDatabases } from "../../src/testing/index";
import type { PostgresRunDatabasesOptions } from "../../src/testing/index";
import { FIXTURE_MIGRATIONS, MIGRATION_DATABASE_VARIABLE, migrationDatabaseUrl, openRunDatabases } from "./support/database";

const MACHINERY_DOMAIN = "machinery";
// Nothing listens on port 1 on this machine: the connection is refused immediately.
const CLOSED_PORT = "1";
const WRONG_PASSWORD = "wrong-password";
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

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

type Row = PostgresRow<typeof rows>;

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
} as const satisfies PostgresConstraints<Row>;

const OPEN_GUARD: PostgresGuard<typeof rows, Row> = {
  when: (table) => eq(table.state, "OPEN"),
  otherwise: (row) =>
    AppErrors.failedPrecondition(`row ${row.id} is not open`, { reason: "ROW_NOT_OPEN", domain: MACHINERY_DOMAIN }),
};

const UNAVAILABLE = { ok: false, error: { code: "UNAVAILABLE", reason: "STORAGE_UNAVAILABLE", domain: MACHINERY_DOMAIN } };

let databases: PostgresRunDatabases;
let machineryUrl: string;
const opened: PostgresDb[] = [];

// One database per file: each DROP DATABASE waits for a server checkpoint, so the cases recreate the table, not the database.
beforeAll(async () => {
  databases = await openRunDatabases();
  machineryUrl = await databases.empty(migrationDatabaseUrl());
});

afterEach(async () => {
  await Promise.all(opened.splice(0).map((db) => db.close()));
});

afterAll(async () => {
  await databases.close();
});

function optionsFor(databaseUrl: string): PostgresPersistenceOptions {
  return { errorDomain: MACHINERY_DOMAIN, databaseUrl, migrationsFolder: "unused" };
}

async function machineryDb(): Promise<PostgresDb> {
  const db = await PostgresDb.open(optionsFor(machineryUrl));
  opened.push(db);
  await db.root.execute(sql`drop table if exists rows`);
  await db.root.execute(sql`create table rows (id uuid primary key, grp text not null, state text not null)`);
  await db.root.execute(sql`create unique index rows_one_open_per_group on rows (grp) where state = 'OPEN'`);
  return db;
}

function row(id: string, grp: string, state: Row["state"]): Row {
  return { id, grp, state };
}

async function rowsOf(constraints: PostgresConstraints<Row> = ROW_CONSTRAINTS): Promise<[PostgresDb, PostgresTable<typeof rows>]> {
  const db = await machineryDb();
  return [db, db.table(rows, constraints)];
}

async function stored(db: PostgresDb): Promise<Row[]> {
  return db.root.select().from(rows).orderBy(rows.id);
}

function urlWith(change: (url: URL) => void): string {
  const url = new URL(migrationDatabaseUrl());
  change(url);
  return url.toString();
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
  const syntax = postgresRun(() => db.root.execute(sql`selec 1`), row(R1, "g1", "OPEN"), ROW_CONSTRAINTS, MACHINERY_DOMAIN);
  const notNull = postgresRun(
    () => db.root.execute(sql`insert into rows (id, grp, state) values (${R1}, null, 'OPEN')`),
    row(R1, "g1", "OPEN"),
    ROW_CONSTRAINTS,
    MACHINERY_DOMAIN,
  );

  await expect(syntax).rejects.toThrow();
  await expect(notNull).rejects.toThrow();
});

it("run connection terminated during the query is unavailable and the pool recovers", async () => {
  const db = await machineryDb();
  const terminated = await postgresRun(
    () => db.root.execute(sql`select pg_terminate_backend(pg_backend_pid())`),
    row(R1, "g1", "OPEN"),
    ROW_CONSTRAINTS,
    MACHINERY_DOMAIN,
  );

  expect(terminated).toMatchObject(UNAVAILABLE);
  expect(await db.table(rows, ROW_CONSTRAINTS).insert(row(R1, "g1", "OPEN"))).toMatchObject({ ok: true });
});

it("table insert on a closed pool is unavailable", async () => {
  const [db, closing] = await rowsOf();
  await db.close();

  expect(await closing.insert(row(R1, "g1", "OPEN"))).toMatchObject(UNAVAILABLE);
});

it("db open on a closed port is unavailable without the address", async () => {
  const closedUrl = urlWith((url) => {
    url.port = CLOSED_PORT;
  });
  const refused = PostgresDb.open(optionsFor(closedUrl));

  await expect(refused).rejects.toBeInstanceOf(PostgresUnavailableError);
  await expect(refused).rejects.toMatchObject({ code: "ECONNREFUSED", message: "Postgres is unreachable (ECONNREFUSED)" });
});

it("db open with a wrong password is unavailable without the password", async () => {
  const wrongUrl = urlWith((url) => {
    url.password = WRONG_PASSWORD;
  });
  const refused = PostgresDb.open(optionsFor(wrongUrl));

  await expect(refused).rejects.toBeInstanceOf(PostgresUnavailableError);
  await expect(refused).rejects.toMatchObject({ code: "28P01", message: "Postgres is unreachable (28P01)" });
});

it("run databases on a closed port name the variable, not the address", async () => {
  const closedUrl = urlWith((url) => {
    url.port = CLOSED_PORT;
  });
  const options: PostgresRunDatabasesOptions = {
    adminUrl: closedUrl,
    adminVariable: MIGRATION_DATABASE_VARIABLE,
    prefix: "persistence_postgres_gone",
    prepareSql: "",
    migrationsFolder: "unused",
  };

  await expect(PostgresRunDatabases.open(options)).rejects.toThrow(
    new Error("Postgres at MIGRATION_DATABASE_URL is unreachable — start it: docker compose --profile native up -d"),
  );
});

// Each DROP DATABASE waits for a server checkpoint, so the case with three drops takes longer than usual.
it("run databases drop abandoned bases older than an hour and keep fresh ones", { timeout: 20_000 }, async () => {
  const prefix = "persistence_postgres_old";
  const admin = await PostgresDb.open(optionsFor(migrationDatabaseUrl()));
  opened.push(admin);
  const abandoned = `${prefix}_${Date.now() - TWO_HOURS_MS}_dead_tpl`;
  const fresh = `${prefix}_${Date.now()}_live_tpl`;
  await admin.root.execute(sql`create database ${sql.identifier(abandoned)}`);
  await admin.root.execute(sql`create database ${sql.identifier(fresh)}`);
  const cleaning = await PostgresRunDatabases.open({
    adminUrl: migrationDatabaseUrl(),
    adminVariable: MIGRATION_DATABASE_VARIABLE,
    prefix,
    prepareSql: "",
    migrationsFolder: FIXTURE_MIGRATIONS,
  });
  const left = await admin.root.execute<{ datname: string }>(
    sql`select datname from pg_database where datname in (${abandoned}, ${fresh}) order by datname`,
  );
  await admin.root.execute(sql`drop database if exists ${sql.identifier(fresh)} with (force)`);
  await cleaning.close();

  expect(left.rows.map((base) => base.datname)).toEqual([fresh]);
});
