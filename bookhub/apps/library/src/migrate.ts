import "reflect-metadata";
import { runApp } from "@packages/bootstrap";
import { MIGRATE_HOOKS } from "./app.hooks";
import { persistenceModule } from "./app.module";
import { persistenceSchema } from "./bootstrap/config/env.schema-config";
import { SERVER } from "./bootstrap/config/server.constant-tuning";

void runApp({
  env: persistenceSchema,
  module: persistenceModule,
  shutdownTimeoutMs: SERVER.shutdownTimeoutMs,
  hooks: MIGRATE_HOOKS,
});
