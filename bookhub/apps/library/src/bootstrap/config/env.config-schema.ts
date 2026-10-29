import { MEMORY_PERSISTENCE } from "@packages/persistence-memory";
import { PGLITE_PERSISTENCE } from "@packages/persistence-pglite";
import { POSTGRES_PERSISTENCE } from "@packages/persistence-postgres";
import { z } from "zod";

export const persistenceSchema = z.discriminatedUnion("PERSISTENCE", [
  MEMORY_PERSISTENCE.schema,
  PGLITE_PERSISTENCE.schema,
  POSTGRES_PERSISTENCE.schema,
]);

export const envSchema = z
  .object({
    HOST: z.string().min(1),
    PORT: z.coerce.number().int().min(0).max(65535),
  })
  .and(persistenceSchema);

export type AppConfig = z.infer<typeof envSchema>;

export type PersistenceConfig = z.infer<typeof persistenceSchema>;

export type PersistenceKind = AppConfig["PERSISTENCE"];
