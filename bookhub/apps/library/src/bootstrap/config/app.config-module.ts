import { Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import type { AppConfig } from "./env.config-schema";
import { SERVER_CONFIG } from "./server.config-token";
import type { ServerConfig } from "./server.config-token";

@Module({})
export class AppConfigModule {
  static register(config: AppConfig): DynamicModule {
    return {
      module: AppConfigModule,
      providers: [{ provide: SERVER_CONFIG, useValue: { host: config.HOST, port: config.PORT } satisfies ServerConfig }],
      exports: [SERVER_CONFIG],
    };
  }
}
