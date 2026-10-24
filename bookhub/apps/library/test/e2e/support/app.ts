import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { MIGRATIONS } from "@packages/core";
import type { Migrations } from "@packages/core";
import { createApp } from "@apps/library/app";
import { AppModule } from "@apps/library/app.module";
import { envSchema, formatEnvError } from "@apps/library/bootstrap/config/env.schema-config";
import type { Env } from "@apps/library/bootstrap/config/env.schema-config";

export const MISSING_ID = "00000000-0000-0000-0000-000000000000";

// Configuration with the same schema as in main.ts: PORT is set by the e2e project, PERSISTENCE and PGLITE_DATA_DIR by the test:memory and test:pglite scripts.
function readEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(formatEnvError(parsed.error));
  }
  return parsed.data;
}

// The same sequence as in CI: first db:migrate with the same contract, then the launch.
// On memory apply does nothing, on pglite with memory:// the database is new each time.
async function migrateAndInit(app: INestApplication): Promise<INestApplication> {
  await app.get<Migrations>(MIGRATIONS).apply();
  await app.init();
  return app;
}

// The whole app, as main.ts assembles it, but without a port: supertest talks to its HTTP server.
export async function startApp(): Promise<INestApplication> {
  return migrateAndInit(await createApp(readEnv()));
}

// The same app through the Nest testing module with a single provider replaced.
export async function startAppWith(token: symbol | string, value: unknown): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(readEnv())] })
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
