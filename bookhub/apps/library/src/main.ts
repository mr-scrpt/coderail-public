import "reflect-metadata";
import { runApp } from "@packages/bootstrap";
import { SERVER_HOOKS } from "./app.hooks";
import { AppModule } from "./app.module";
import { envSchema } from "./bootstrap/config/env.schema-config";
import { SERVER } from "./bootstrap/config/server.constant-tuning";

void runApp({
  env: envSchema,
  module: (env) => AppModule.register(env),
  shutdownTimeoutMs: SERVER.shutdownTimeoutMs,
  hooks: SERVER_HOOKS,
});
