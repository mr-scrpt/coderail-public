import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import type { Env } from "./env.schema-config";
import { SERVER_CONFIG } from "./app-config.constant-token";
import type { ServerConfig } from "./app-config.constant-token";

@Module({})
export class AppConfigModule {
  static register(env: Env): DynamicModule {
    return {
      module: AppConfigModule,
      providers: [{ provide: SERVER_CONFIG, useValue: { host: env.HOST, port: env.PORT } satisfies ServerConfig }],
      exports: [SERVER_CONFIG],
    };
  }
}
