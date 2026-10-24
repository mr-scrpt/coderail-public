import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/modules/*/infrastructure/persistence/records/postgres-*.record.ts",
  out: "./migrations/postgres",
});
