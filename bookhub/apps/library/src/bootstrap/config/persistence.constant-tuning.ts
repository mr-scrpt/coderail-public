import { join } from "node:path";

// From src the path leads to apps/library/migrations, from dist/src to dist/migrations, where the build puts them.
export const PERSISTENCE_MIGRATIONS = {
  pglite: join(__dirname, "../../../migrations/pglite"),
  postgres: join(__dirname, "../../../migrations/postgres"),
} as const;
