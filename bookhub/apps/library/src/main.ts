import { createApp } from "./app";
import { SERVER_CONFIG } from "./bootstrap/config/app-config.constant-token";
import type { ServerConfig } from "./bootstrap/config/app-config.constant-token";
import { envSchema, formatEnvError } from "./bootstrap/config/env.schema-config";
import type { Env } from "./bootstrap/config/env.schema-config";
import { SERVER } from "./bootstrap/config/server.constant-tuning";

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

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error(formatEnvError(parsed.error));
  process.exit(1);
}

bootstrap(parsed.data).catch((error) => {
  console.error(error);
  process.exit(1);
});
