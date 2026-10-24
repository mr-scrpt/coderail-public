import { MIGRATIONS } from "@packages/core";
import type { Migrations } from "@packages/core";
import { createMigrationsContext, formatStartupError } from "./app";
import { formatEnvError, persistenceSchema } from "./bootstrap/config/env.schema-config";
import type { PersistenceEnv } from "./bootstrap/config/env.schema-config";

// The db:migrate task: the same schema and the same storage map as main.ts, without HTTP.
async function migrate(env: PersistenceEnv): Promise<void> {
  const context = await createMigrationsContext(env);
  try {
    const applied = await context.get<Migrations>(MIGRATIONS).apply();
    console.log(applied.length > 0 ? `Applied migrations: ${applied.join(", ")}` : "No pending migrations");
  } finally {
    await context.close();
  }
}

const parsed = persistenceSchema.safeParse(process.env);
if (!parsed.success) {
  console.error(formatEnvError(parsed.error));
  process.exit(1);
}

migrate(parsed.data).catch((error: unknown) => {
  console.error(formatStartupError(error) ?? error);
  process.exit(1);
});
