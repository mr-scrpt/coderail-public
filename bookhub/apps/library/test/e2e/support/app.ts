import "reflect-metadata";
import type { INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { Test } from "@nestjs/testing";
import { InvalidEnvError } from "@packages/bootstrap";
import { MIGRATIONS } from "@packages/core";
import type { Migrations } from "@packages/core";
import { AppModule } from "@apps/library/app.module";
import { envSchema } from "@apps/library/bootstrap/config/env.config-schema";
import type { AppConfig, PersistenceKind } from "@apps/library/bootstrap/config/env.config-schema";
import { runDatabases } from "../../support/postgres-run";

export const MISSING_ID = "00000000-0000-0000-0000-000000000000";

type RunConfigVariants = {
  [K in PersistenceKind]: (config: Extract<AppConfig, { PERSISTENCE: K }>) => Promise<AppConfig>;
};

const RUN_CONFIG_VARIANTS: RunConfigVariants = {
  memory: async (config) => config,
  pglite: async (config) => config,
  postgres: async (config) => ({ ...config, DATABASE_URL: await (await runDatabases()).clone(config.DATABASE_URL) }),
};

function runConfigOf<K extends PersistenceKind>(config: Extract<AppConfig, { PERSISTENCE: K }>): Promise<AppConfig> {
  const prepare: RunConfigVariants[K] = RUN_CONFIG_VARIANTS[config.PERSISTENCE];
  return prepare(config);
}

function readConfig(): Promise<AppConfig> {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new InvalidEnvError(parsed.error);
  }
  return runConfigOf(parsed.data);
}

async function migrateAndInit(app: INestApplication): Promise<INestApplication> {
  await app.get<Migrations>(MIGRATIONS).apply();
  await app.init();
  return app;
}

export async function startApp(): Promise<INestApplication> {
  return migrateAndInit(await NestFactory.create(AppModule.register(await readConfig()), { abortOnError: false }));
}

export async function startAppWith(token: symbol | string, value: unknown): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(await readConfig())] })
    .overrideProvider(token)
    .useValue(value)
    .compile();
  return migrateAndInit(moduleRef.createNestApplication());
}

export function listPath(
  collection: string,
  defaults: Readonly<Record<string, string>>,
  overrides: Readonly<Record<string, string | undefined>> = {},
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...defaults, ...overrides })) {
    if (value !== undefined) {
      params.set(key, value);
    }
  }
  return `/${collection}?${params.toString()}`;
}
