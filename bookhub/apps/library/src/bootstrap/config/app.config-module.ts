import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import type { Env } from "./env.config-schema";
import { SERVER_CONFIG } from "./server.config-token";
import type { ServerConfig } from "./server.config-token";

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
