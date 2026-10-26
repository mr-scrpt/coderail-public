import { join } from "node:path";

export const PERSISTENCE_MIGRATIONS = {
  pglite: join(__dirname, "../../../migrations/pglite"),
  postgres: join(__dirname, "../../../migrations/postgres"),
} as const;
