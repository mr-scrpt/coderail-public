import { expect, it } from "vitest";
import {
  envSchema,
  formatDatabaseUnavailable,
  formatDataDirInUse,
  formatDataDirLockLost,
  formatEnvError,
  formatMigrationsDenied,
} from "@apps/library/bootstrap/config/env.schema-config";

it.each([
  ["memory", { HOST: "127.0.0.1", PORT: "3000", PERSISTENCE: "memory", OTHER: "x" }, { HOST: "127.0.0.1", PORT: 3000, PERSISTENCE: "memory" }],
  [
    "pglite",
    { HOST: "127.0.0.1", PORT: "3000", PERSISTENCE: "pglite", PGLITE_DATA_DIR: "./data", OTHER: "x" },
    { HOST: "127.0.0.1", PORT: 3000, PERSISTENCE: "pglite", PGLITE_DATA_DIR: "./data" },
  ],
  [
    "postgres",
    { HOST: "127.0.0.1", PORT: "3000", PERSISTENCE: "postgres", DATABASE_URL: "postgres://library_app:secret@127.0.0.1:5432/library", OTHER: "x" },
    { HOST: "127.0.0.1", PORT: 3000, PERSISTENCE: "postgres", DATABASE_URL: "postgres://library_app:secret@127.0.0.1:5432/library" },
  ],
])("env schema keeps only the known settings of %s", (_name, env, expected) => {
  const parsed = envSchema.safeParse(env);

  expect(parsed.data).toEqual(expected);
});

// The failure text is checked against the golden file: it is the same text that main.ts prints.
it.each([
  ["missing persistence", { HOST: "127.0.0.1", PORT: "3000" }, "missing-persistence.txt"],
  ["unknown persistence", { HOST: "127.0.0.1", PORT: "3000", PERSISTENCE: "sqlite" }, "unknown-persistence.txt"],
  ["pglite without PGLITE_DATA_DIR", { HOST: "127.0.0.1", PORT: "3000", PERSISTENCE: "pglite" }, "pglite-without-data-dir.txt"],
  ["postgres without DATABASE_URL", { HOST: "127.0.0.1", PORT: "3000", PERSISTENCE: "postgres" }, "postgres-without-database-url.txt"],
  [
    "postgres with a DATABASE_URL of another protocol",
    { HOST: "127.0.0.1", PORT: "3000", PERSISTENCE: "postgres", DATABASE_URL: "mysql://127.0.0.1:3306/library" },
    "postgres-with-foreign-database-url.txt",
  ],
  ["missing host", { PORT: "3000", PERSISTENCE: "memory" }, "missing-host.txt"],
  ["invalid port", { HOST: "127.0.0.1", PORT: "abc", PERSISTENCE: "memory" }, "invalid-port.txt"],
])("env schema refuses %s", async (_name, env, snapshot) => {
  const parsed = envSchema.safeParse(env);

  expect(parsed.success).toBe(false);
  if (!parsed.success) {
    await expect(formatEnvError(parsed.error)).toMatchFileSnapshot(`./__snapshots__/env.schema-config/${snapshot}`);
  }
});

// The texts of the data folder lock, the unreachable database and the migration failure are the same as those printed by main.ts and migrate.ts.
it.each([
  ["data directory in use", formatDataDirInUse("./.data/pglite"), "data-dir-in-use.txt"],
  ["data directory lock lost", formatDataDirLockLost("./.data/pglite"), "data-dir-lock-lost.txt"],
  ["database unavailable", formatDatabaseUnavailable("DATABASE_URL"), "database-unavailable.txt"],
  ["migrations denied", formatMigrationsDenied("DATABASE_URL", "permission denied for database library"), "migrations-denied.txt"],
])("env text of %s", async (_name, text, snapshot) => {
  await expect(text).toMatchFileSnapshot(`./__snapshots__/env.schema-config/${snapshot}`);
});
