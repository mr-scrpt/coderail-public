import { MIGRATIONS } from "@packages/core";
import type { Migrations } from "@packages/core";
import { createApp, createMigrationsContext, formatPendingMigrations, formatStartupError } from "./app";
import { SERVER_CONFIG } from "./bootstrap/config/app-config.constant-token";
import type { ServerConfig } from "./bootstrap/config/app-config.constant-token";
import { envSchema, formatEnvError } from "./bootstrap/config/env.schema-config";
import type { Env } from "./bootstrap/config/env.schema-config";
import { SERVER } from "./bootstrap/config/server.constant-tuning";

// The migrations context is closed before the app starts: it releases the data folder.
async function pendingMigrations(env: Env): Promise<readonly string[]> {
  const context = await createMigrationsContext(env);
  try {
    return await context.get<Migrations>(MIGRATIONS).pending();
  } finally {
    await context.close();
  }
}

async function bootstrap(env: Env): Promise<void> {
  const app = await createApp(env);
  const config = app.get<ServerConfig>(SERVER_CONFIG);
  await app.listen(config.port, SERVER.host);
  process.on("SIGTERM", () => {
    const timer = setTimeout(() => process.exit(1), SERVER.shutdownTimeoutMs);
    void app.close().then(() => {
      clearTimeout(timer);
      process.exit(0);
    });
  });
}

async function start(env: Env): Promise<void> {
  const pending = await pendingMigrations(env);
  if (pending.length > 0) {
    console.error(formatPendingMigrations(pending));
    process.exit(1);
  }
  await bootstrap(env);
}

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error(formatEnvError(parsed.error));
  process.exit(1);
}

start(parsed.data).catch((error: unknown) => {
  console.error(formatStartupError(error) ?? error);
  process.exit(1);
});
