import "reflect-metadata";
import type { INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import type { Env } from "./bootstrap/config/env.schema-config";

export async function createApp(env: Env): Promise<INestApplication> {
  return NestFactory.create(AppModule.register(env));
}
