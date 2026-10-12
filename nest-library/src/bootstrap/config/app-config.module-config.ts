import { Module } from "@nestjs/common";
import { envSchema } from "./env.schema-config";
import { SERVER_CONFIG } from "./app-config.constant-token";
import type { ServerConfig } from "./app-config.constant-token";

@Module({
  providers: [
    {
      provide: SERVER_CONFIG,
      useFactory: (): ServerConfig => ({ port: envSchema.parse(process.env).PORT }),
    },
  ],
  exports: [SERVER_CONFIG],
})
export class AppConfigModule {}
