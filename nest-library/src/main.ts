import { createApp } from "./app";
import { SERVER_CONFIG } from "./bootstrap/config/app-config.constant-token";
import type { ServerConfig } from "./bootstrap/config/app-config.constant-token";
import { SERVER } from "./bootstrap/config/server.constant-tuning";

async function bootstrap(): Promise<void> {
  const app = await createApp();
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

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
