import { join } from "node:path";
import { expect, it } from "vitest";
import { POSTGRES_PERSISTENCE, PostgresPersistenceModule } from "../../src/index";

it("postgres variant takes a postgres DATABASE_URL and refuses others", () => {
  expect(POSTGRES_PERSISTENCE.kind).toBe("postgres");
  expect(POSTGRES_PERSISTENCE.schema.safeParse({ PERSISTENCE: "postgres", DATABASE_URL: "postgres://u:p@localhost:5432/db" }).success).toBe(true);
  expect(POSTGRES_PERSISTENCE.schema.safeParse({ PERSISTENCE: "postgres" }).success).toBe(false);
  expect(POSTGRES_PERSISTENCE.schema.safeParse({ PERSISTENCE: "postgres", DATABASE_URL: "mysql://localhost/db" }).success).toBe(false);
});

it("postgres variant builds the postgres persistence module", () => {
  const built = POSTGRES_PERSISTENCE.module(
    { DATABASE_URL: "postgres://u:p@localhost:5432/db" },
    { errorDomain: "test", migrationsRoot: "migrations" },
  );

  expect(built.module).toBe(PostgresPersistenceModule);
});

it("postgres variant puts its migrations in the folder named by its kind under the root", () => {
  const built = POSTGRES_PERSISTENCE.module({ DATABASE_URL: "postgres://u:p@localhost:5432/db" }, { errorDomain: "test", migrationsRoot: "root" });
  const options = built.providers?.flatMap((provider) => (typeof provider === "object" && "useValue" in provider ? [provider.useValue] : []));

  expect(options).toContainEqual(expect.objectContaining({ migrationsFolder: join("root", POSTGRES_PERSISTENCE.kind) }));
});
