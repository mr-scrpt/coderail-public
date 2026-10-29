import { join } from "node:path";
import { z } from "zod";
import { PglitePersistenceModule } from "./pglite-persistence.module";

const KIND = "pglite";

export const PGLITE_PERSISTENCE = {
  kind: KIND,
  schema: z.object({ PERSISTENCE: z.literal(KIND), PGLITE_DATA_DIR: z.string().min(1) }),
  module: (config: { readonly PGLITE_DATA_DIR: string }, common: { readonly errorDomain: string; readonly migrationsRoot: string }) =>
    PglitePersistenceModule.register({
      errorDomain: common.errorDomain,
      dataDir: config.PGLITE_DATA_DIR,
      migrationsFolder: join(common.migrationsRoot, KIND),
    }),
} as const;
