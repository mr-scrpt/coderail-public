import { composeHooks } from "@packages/bootstrap";
import { PGLITE_HOOKS } from "@packages/persistence-pglite";
import { POSTGRES_HOOKS } from "@packages/persistence-postgres";
import { MIGRATIONS_APPLY_HOOKS, MIGRATIONS_CHECK_HOOKS } from "./bootstrap/migrations/migrations.hooks-migrations";

export const SERVER_HOOKS = composeHooks(MIGRATIONS_CHECK_HOOKS, PGLITE_HOOKS, POSTGRES_HOOKS);

export const MIGRATE_HOOKS = composeHooks(MIGRATIONS_APPLY_HOOKS, PGLITE_HOOKS, POSTGRES_HOOKS);
