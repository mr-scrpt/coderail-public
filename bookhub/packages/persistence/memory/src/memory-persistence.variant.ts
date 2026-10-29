import { z } from "zod";
import { MemoryPersistenceModule } from "./memory-persistence.module";

export const MEMORY_PERSISTENCE = {
  kind: "memory",
  schema: z.object({ PERSISTENCE: z.literal("memory") }),
  module: (_config: { readonly PERSISTENCE: "memory" }, common: { readonly errorDomain: string }) =>
    MemoryPersistenceModule.register({ errorDomain: common.errorDomain }),
} as const;
