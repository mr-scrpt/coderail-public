import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { createApp } from "@apps/library/app";
import { AppModule } from "@apps/library/app.module";
import { envSchema, formatEnvError } from "@apps/library/bootstrap/config/env.schema-config";
import type { Env } from "@apps/library/bootstrap/config/env.schema-config";

export const MISSING_ID = "00000000-0000-0000-0000-000000000000";

// Configuration with the same schema as in main.ts: PORT is set by the e2e project, PERSISTENCE by the test:memory script.
function readEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(formatEnvError(parsed.error));
  }
  return parsed.data;
}

// The whole app, as main.ts assembles it, but without a port: supertest talks to its HTTP server.
export async function startApp(): Promise<INestApplication> {
  const app = await createApp(readEnv());
  await app.init();
  return app;
}

// The same app through the Nest testing module with a single provider replaced.
export async function startAppWith(token: symbol | string, value: unknown): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(readEnv())] })
    .overrideProvider(token)
    .useValue(value)
    .compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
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
