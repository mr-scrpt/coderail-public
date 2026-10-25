import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: [
    "./src/modules/*/infrastructure/persistence/records/postgres-*.record.ts",
    "../../packages/persistence/postgres/src/postgres-operation-keys.table.ts",
  ],
  out: "./migrations/postgres",
});
