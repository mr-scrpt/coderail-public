import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: [
    "./src/modules/*/infrastructure/persistence/records/pglite-*.record.ts",
    "../../packages/persistence/pglite/src/pglite-operation-keys.table.ts",
  ],
  out: "./migrations/pglite",
});
