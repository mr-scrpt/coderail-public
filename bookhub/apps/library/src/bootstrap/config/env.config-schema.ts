import { z } from "zod";

export const persistenceSchema = z.discriminatedUnion("PERSISTENCE", [
  z.object({ PERSISTENCE: z.literal("memory") }),
  z.object({ PERSISTENCE: z.literal("pglite"), PGLITE_DATA_DIR: z.string().min(1) }),
  z.object({ PERSISTENCE: z.literal("postgres"), DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }) }),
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
