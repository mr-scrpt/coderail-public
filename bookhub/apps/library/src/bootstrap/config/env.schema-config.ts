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

export type Env = z.infer<typeof envSchema>;

export type PersistenceEnv = z.infer<typeof persistenceSchema>;

export type PersistenceKind = Env["PERSISTENCE"];

export function formatEnvError(error: z.ZodError): string {
  return `Invalid environment:\n${z.prettifyError(error)}`;
}

export function formatDataDirLockLost(dataDir: string): string {
  return `PGLITE_DATA_DIR ${dataDir} lock was lost — stopping`;
}

export function formatDataDirInUse(dataDir: string): string {
  return `PGLITE_DATA_DIR ${dataDir} is in use by another process — stop it first`;
}

export function formatDatabaseUnavailable(variable: string): string {
  return `Postgres at ${variable} is unreachable — start it: docker compose --profile native up -d`;
}

export function formatMigrationsDenied(variable: string, reason: string): string {
  return `Role at ${variable} cannot apply migrations (${reason}) — run db:migrate under the migration role`;
}
