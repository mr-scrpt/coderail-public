import { expect, it } from "vitest";
import { envSchema, formatEnvError } from "@apps/library/bootstrap/config/env.schema-config";

it("env schema keeps only the known settings", () => {
  const parsed = envSchema.safeParse({ PORT: "3000", PERSISTENCE: "memory", OTHER: "x" });

  expect(parsed.data).toEqual({ PORT: 3000, PERSISTENCE: "memory" });
});

// The failure text is checked against the golden file: it is the same text that main.ts prints.
it.each([
  ["missing persistence", { PORT: "3000" }, "missing-persistence.txt"],
  ["unknown persistence", { PORT: "3000", PERSISTENCE: "pglite" }, "unknown-persistence.txt"],
  ["invalid port", { PORT: "abc", PERSISTENCE: "memory" }, "invalid-port.txt"],
])("env schema refuses %s", async (_name, env, snapshot) => {
  const parsed = envSchema.safeParse(env);

  expect(parsed.success).toBe(false);
  if (!parsed.success) {
    await expect(formatEnvError(parsed.error)).toMatchFileSnapshot(`./__snapshots__/env.schema-config/${snapshot}`);
  }
});
