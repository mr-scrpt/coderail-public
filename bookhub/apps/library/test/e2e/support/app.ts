import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { MIGRATIONS } from "@packages/core";
import type { Migrations } from "@packages/core";
import { createApp } from "@apps/library/app";
import { AppModule } from "@apps/library/app.module";
import { envSchema, formatEnvError } from "@apps/library/bootstrap/config/env.schema-config";
import type { Env, PersistenceKind } from "@apps/library/bootstrap/config/env.schema-config";
import { runDatabases } from "../../support/postgres-run";

export const MISSING_ID = "00000000-0000-0000-0000-000000000000";

type RunEnvVariants = {
  [K in PersistenceKind]: (env: Extract<Env, { PERSISTENCE: K }>) => Promise<Env>;
};

// Environment of a single app launch: memory and pglite with memory:// are new each time anyway,
// postgres gets its own database: a clone of the run template with migrations, under the app role from DATABASE_URL.
const RUN_ENV_VARIANTS: RunEnvVariants = {
  memory: async (env) => env,
  pglite: async (env) => env,
  postgres: async (env) => ({ ...env, DATABASE_URL: await (await runDatabases()).clone(env.DATABASE_URL) }),
};

// The generic K ties a map row to its environment variant: over the union of variants the call does not resolve (TS #30581).
function runEnvOf<K extends PersistenceKind>(env: Extract<Env, { PERSISTENCE: K }>): Promise<Env> {
  const prepare: RunEnvVariants[K] = RUN_ENV_VARIANTS[env.PERSISTENCE];
  return prepare(env);
}

// Configuration with the same schema as in main.ts: PORT and HOST are set by the e2e project, PERSISTENCE and PGLITE_DATA_DIR by the test:memory and test:pglite scripts,
// DATABASE_URL for test:postgres comes from bookhub/.env.native via Nx.
function readEnv(): Promise<Env> {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(formatEnvError(parsed.error));
  }
  return runEnvOf(parsed.data);
}

// The same sequence as in CI: first db:migrate with the same contract, then the launch.
// On memory apply does nothing, on pglite with memory:// the database is new each time, on a postgres clone the migrations are already applied.
async function migrateAndInit(app: INestApplication): Promise<INestApplication> {
  await app.get<Migrations>(MIGRATIONS).apply();
  await app.init();
  return app;
}

// The whole app, as main.ts assembles it, but without a port: supertest talks to its HTTP server.
export async function startApp(): Promise<INestApplication> {
  return migrateAndInit(await createApp(await readEnv()));
}

// The same app through the Nest testing module with a single provider replaced.
export async function startAppWith(token: symbol | string, value: unknown): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(await readEnv())] })
    .overrideProvider(token)
    .useValue(value)
    .compile();
  return migrateAndInit(moduleRef.createNestApplication());
}

// List URL: defaults plus overrides; an override of undefined removes the parameter from the request.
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
