import { z } from "zod";
import { PostgresPersistenceModule } from "./postgres-persistence.module";

export const POSTGRES_PERSISTENCE = {
  kind: "postgres",
  schema: z.object({ PERSISTENCE: z.literal("postgres"), DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }) }),
  module: (config: { readonly DATABASE_URL: string }, common: { readonly errorDomain: string; readonly migrationsFolder: string }) =>
    PostgresPersistenceModule.register({
      errorDomain: common.errorDomain,
      databaseUrl: config.DATABASE_URL,
      migrationsFolder: common.migrationsFolder,
    }),
} as const;
