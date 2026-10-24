import { expect, it } from "vitest";
import {
  envSchema,
  formatDataDirInUse,
  formatDataDirLockLost,
  formatEnvError,
} from "@apps/library/bootstrap/config/env.schema-config";

it.each([
  ["memory", { PORT: "3000", PERSISTENCE: "memory", OTHER: "x" }, { PORT: 3000, PERSISTENCE: "memory" }],
  [
    "pglite",
    { PORT: "3000", PERSISTENCE: "pglite", PGLITE_DATA_DIR: "./data", OTHER: "x" },
    { PORT: 3000, PERSISTENCE: "pglite", PGLITE_DATA_DIR: "./data" },
  ],
])("env schema keeps only the known settings of %s", (_name, env, expected) => {
  const parsed = envSchema.safeParse(env);

  expect(parsed.data).toEqual(expected);
});

// The failure text is checked against the golden file: it is the same text that main.ts prints.
it.each([
  ["missing persistence", { PORT: "3000" }, "missing-persistence.txt"],
  ["unknown persistence", { PORT: "3000", PERSISTENCE: "sqlite" }, "unknown-persistence.txt"],
  ["pglite without PGLITE_DATA_DIR", { PORT: "3000", PERSISTENCE: "pglite" }, "pglite-without-data-dir.txt"],
  ["invalid port", { PORT: "abc", PERSISTENCE: "memory" }, "invalid-port.txt"],
])("env schema refuses %s", async (_name, env, snapshot) => {
  const parsed = envSchema.safeParse(env);

  expect(parsed.success).toBe(false);
  if (!parsed.success) {
    await expect(formatEnvError(parsed.error)).toMatchFileSnapshot(`./__snapshots__/env.schema-config/${snapshot}`);
  }
});

// The data folder lock texts are the same as those printed by main.ts and migrate.ts.
it.each([
  ["data directory in use", formatDataDirInUse("./.data/pglite"), "data-dir-in-use.txt"],
  ["data directory lock lost", formatDataDirLockLost("./.data/pglite"), "data-dir-lock-lost.txt"],
])("env text of %s", async (_name, text, snapshot) => {
  await expect(text).toMatchFileSnapshot(`./__snapshots__/env.schema-config/${snapshot}`);
});
