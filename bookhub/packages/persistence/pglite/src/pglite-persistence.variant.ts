import { z } from "zod";
import { PglitePersistenceModule } from "./pglite-persistence.module";

export const PGLITE_PERSISTENCE = {
  kind: "pglite",
  schema: z.object({ PERSISTENCE: z.literal("pglite"), PGLITE_DATA_DIR: z.string().min(1) }),
  module: (config: { readonly PGLITE_DATA_DIR: string }, common: { readonly errorDomain: string; readonly migrationsFolder: string }) =>
    PglitePersistenceModule.register({
      errorDomain: common.errorDomain,
      dataDir: config.PGLITE_DATA_DIR,
      migrationsFolder: common.migrationsFolder,
    }),
} as const;
