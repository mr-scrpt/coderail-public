import { join } from "node:path";
import { z } from "zod";
import { PostgresPersistenceModule } from "./postgres-persistence.module";

const KIND = "postgres";

export const POSTGRES_PERSISTENCE = {
  kind: KIND,
  schema: z.object({ PERSISTENCE: z.literal(KIND), DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }) }),
  module: (config: { readonly DATABASE_URL: string }, common: { readonly errorDomain: string; readonly migrationsRoot: string }) =>
    PostgresPersistenceModule.register({
      errorDomain: common.errorDomain,
      databaseUrl: config.DATABASE_URL,
      migrationsFolder: join(common.migrationsRoot, KIND),
    }),
} as const;
