import { expect, it } from "vitest";
import { MEMORY_PERSISTENCE, MemoryPersistenceModule } from "../../src/index";

it("memory variant names its kind and takes no variable of its own", () => {
  expect(MEMORY_PERSISTENCE.kind).toBe("memory");
  expect(MEMORY_PERSISTENCE.schema.safeParse({ PERSISTENCE: "memory" }).success).toBe(true);
  expect(MEMORY_PERSISTENCE.schema.safeParse({ PERSISTENCE: "pglite" }).success).toBe(false);
});

it("memory variant builds the memory persistence module", () => {
  expect(MEMORY_PERSISTENCE.module({ PERSISTENCE: "memory" }, { errorDomain: "test" }).module).toBe(MemoryPersistenceModule);
});
