import { expect, it } from "vitest";
import { BOOTSTRAP_FAILURES, failureText, InvalidEnvError } from "@packages/bootstrap";
import { envSchema, persistenceSchema } from "@apps/library/bootstrap/config/env.config-schema";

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
    await expect(failureText(BOOTSTRAP_FAILURES, new InvalidEnvError(parsed.error))).toMatchFileSnapshot(`./__snapshots__/env.schema-config/${snapshot}`);
  }
});


it.each([
  ["memory", { PERSISTENCE: "memory" }],
  ["pglite", { PERSISTENCE: "pglite", PGLITE_DATA_DIR: "./data" }],
  ["postgres", { PERSISTENCE: "postgres", DATABASE_URL: "postgres://library_app:secret@127.0.0.1:5432/library" }],
])("persistence schema accepts %s", (_name, env) => {
  expect(persistenceSchema.safeParse(env).success).toBe(true);
});

it("persistence schema refuses an unknown kind", () => {
  expect(persistenceSchema.safeParse({ PERSISTENCE: "sqlite" }).success).toBe(false);
});
