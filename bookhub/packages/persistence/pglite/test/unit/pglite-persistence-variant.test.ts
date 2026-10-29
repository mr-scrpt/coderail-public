import { expect, it } from "vitest";
import { PGLITE_PERSISTENCE, PglitePersistenceModule } from "../../src/index";

it("pglite variant takes PGLITE_DATA_DIR and refuses its absence", () => {
  expect(PGLITE_PERSISTENCE.kind).toBe("pglite");
  expect(PGLITE_PERSISTENCE.schema.safeParse({ PERSISTENCE: "pglite", PGLITE_DATA_DIR: "./.data" }).success).toBe(true);
  expect(PGLITE_PERSISTENCE.schema.safeParse({ PERSISTENCE: "pglite" }).success).toBe(false);
  expect(PGLITE_PERSISTENCE.schema.safeParse({ PERSISTENCE: "pglite", PGLITE_DATA_DIR: "" }).success).toBe(false);
});

it("pglite variant builds the pglite persistence module", () => {
  const built = PGLITE_PERSISTENCE.module({ PGLITE_DATA_DIR: "./.data" }, { errorDomain: "test", migrationsFolder: "migrations/pglite" });

  expect(built.module).toBe(PglitePersistenceModule);
});
