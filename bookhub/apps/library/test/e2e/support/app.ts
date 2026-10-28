import "reflect-metadata";
import type { INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { Test } from "@nestjs/testing";
import { InvalidEnvError } from "@packages/bootstrap";
import { MIGRATIONS } from "@packages/core";
import type { Migrations } from "@packages/core";
import { AppModule } from "@apps/library/app.module";
import { envSchema } from "@apps/library/bootstrap/config/env.schema-config";
import type { Env, PersistenceKind } from "@apps/library/bootstrap/config/env.schema-config";
import { runDatabases } from "../../support/postgres-run";

export const MISSING_ID = "00000000-0000-0000-0000-000000000000";

type RunEnvVariants = {
  [K in PersistenceKind]: (env: Extract<Env, { PERSISTENCE: K }>) => Promise<Env>;
};

const RUN_ENV_VARIANTS: RunEnvVariants = {
  memory: async (env) => env,
  pglite: async (env) => env,
  postgres: async (env) => ({ ...env, DATABASE_URL: await (await runDatabases()).clone(env.DATABASE_URL) }),
};

function runEnvOf<K extends PersistenceKind>(env: Extract<Env, { PERSISTENCE: K }>): Promise<Env> {
  const prepare: RunEnvVariants[K] = RUN_ENV_VARIANTS[env.PERSISTENCE];
  return prepare(env);
}

function readEnv(): Promise<Env> {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new InvalidEnvError(parsed.error);
  }
  return runEnvOf(parsed.data);
}

async function migrateAndInit(app: INestApplication): Promise<INestApplication> {
  await app.get<Migrations>(MIGRATIONS).apply();
  await app.init();
  return app;
}

export async function startApp(): Promise<INestApplication> {
  return migrateAndInit(await NestFactory.create(AppModule.register(await readEnv()), { abortOnError: false }));
}

export async function startAppWith(token: symbol | string, value: unknown): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(await readEnv())] })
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
