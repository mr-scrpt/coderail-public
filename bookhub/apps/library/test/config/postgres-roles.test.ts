import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, expect, it } from "vitest";
import { PROJECT } from "@packages/identity";
import { PostgresDb } from "@packages/persistence-postgres";
import { PERSISTENCE_MIGRATIONS_ROOT } from "@apps/library/bootstrap/config/persistence.constant-tuning";
import { readRunEnv, runDatabases } from "../support/postgres-run";

const INSUFFICIENT_PRIVILEGE = "42501";

let db: PostgresDb;

beforeAll(async () => {
  const env = readRunEnv();
  db = await PostgresDb.open({
    errorDomain: PROJECT.name,
    databaseUrl: await (await runDatabases()).clone(env.DATABASE_URL),
    migrationsFolder: join(PERSISTENCE_MIGRATIONS_ROOT, "postgres"),
  });
});

afterAll(async () => {
  await db.close();
});

it("the application role cannot create a table", async () => {
  await expect(db.root.execute(sql`create table intruders (id uuid primary key)`)).rejects.toMatchObject({
    cause: { code: INSUFFICIENT_PRIVILEGE },
  });
});

it("the application role cannot drop a table", async () => {
  await expect(db.root.execute(sql`drop table books`)).rejects.toMatchObject({ cause: { code: INSUFFICIENT_PRIVILEGE } });
});

it("the application role reads and writes rows of a table", async () => {
  const id = randomUUID();

  await db.root.execute(sql`insert into books (id, title, author, status) values (${id}, 'Dune', 'Frank Herbert', 'AVAILABLE')`);
  const found = await db.root.execute<{ id: string }>(sql`select id from books where id = ${id}`);

  expect(found.rows).toEqual([{ id }]);
});
