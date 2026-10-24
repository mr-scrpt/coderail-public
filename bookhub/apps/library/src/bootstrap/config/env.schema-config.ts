import { z } from "zod";

export const persistenceSchema = z.discriminatedUnion("PERSISTENCE", [z.object({ PERSISTENCE: z.literal("memory") })]);

export const envSchema = z
  .object({
    PORT: z.coerce.number().int().min(0).max(65535),
  })
  .and(persistenceSchema);

export type Env = z.infer<typeof envSchema>;

export type PersistenceKind = Env["PERSISTENCE"];

export function formatEnvError(error: z.ZodError): string {
  return `Invalid environment:\n${z.prettifyError(error)}`;
}
