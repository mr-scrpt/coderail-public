import { describe, expect, it } from "vitest";
import { z } from "zod";
import { InvalidEnvError, selectPersistence, UnknownPersistenceError, failureText, BOOTSTRAP_FAILURES } from "../../src/index";

const COMMON = { errorDomain: "test" };

const FIRST = {
  kind: "first",
  schema: z.object({ PERSISTENCE: z.literal("first") }),
  module: (_config: { readonly PERSISTENCE: "first" }, common: { readonly errorDomain: string }) => `first:${common.errorDomain}`,
} as const;

const SECOND = {
  kind: "second",
  schema: z.object({ PERSISTENCE: z.literal("second"), SECOND_PATH: z.string().min(1) }),
  module: (config: { readonly SECOND_PATH: string }, common: { readonly errorDomain: string }) =>
    `second:${config.SECOND_PATH}:${common.errorDomain}`,
} as const;

describe("selectPersistence", () => {
  const select = selectPersistence([FIRST, SECOND], COMMON);

  it("builds the module of the variant named by PERSISTENCE", () => {
    expect(select({ PERSISTENCE: "first" })).toEqual({ kind: "first", module: "first:test" });
    expect(select({ PERSISTENCE: "second", SECOND_PATH: "/data" } as { PERSISTENCE: string })).toEqual({
      kind: "second",
      module: "second:/data:test",
    });
  });

  it("refuses a kind no variant has, naming it", () => {
    expect(() => select({ PERSISTENCE: "third" })).toThrow(UnknownPersistenceError);
    expect(() => select({ PERSISTENCE: "third" })).toThrow("Persistence third is not connected");
  });

  it("refuses the variant's own missing variable with the environment text", () => {
    let thrown: unknown;
    try {
      select({ PERSISTENCE: "second" });
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(InvalidEnvError);
    expect(failureText(BOOTSTRAP_FAILURES, thrown)).toContain("SECOND_PATH");
  });

  it("refuses a variant of a foreign shape at compile time", () => {
    // @ts-expect-error a variant without a schema is not a persistence variant
    selectPersistence([{ kind: "broken", module: () => "x" }], COMMON);
    // @ts-expect-error a variant building another module type than the rest
    selectPersistence([FIRST, { ...FIRST, kind: "numeric", module: () => 1 }], COMMON);
  });
});
