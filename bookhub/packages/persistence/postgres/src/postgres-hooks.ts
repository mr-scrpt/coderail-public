import { defineFailure } from "@packages/bootstrap";
import type { AppHooks } from "@packages/bootstrap";
import { PostgresUnavailableError } from "./postgres-db";
import { PostgresMigrationsDeniedError } from "./postgres-migrations";

export const POSTGRES_HOOKS = {
  onFailure: [
    defineFailure(PostgresUnavailableError, () => "Postgres at DATABASE_URL is unreachable — start it: docker compose --profile native up -d"),
    defineFailure(
      PostgresMigrationsDeniedError,
      (error) => `Role at DATABASE_URL cannot apply migrations (${error.reason}) — run db:migrate under the migration role`,
    ),
  ],
} satisfies AppHooks;
