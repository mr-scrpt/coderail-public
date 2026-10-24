import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/modules/*/infrastructure/persistence/records/pglite-*.record.ts",
  out: "./migrations/pglite",
});
