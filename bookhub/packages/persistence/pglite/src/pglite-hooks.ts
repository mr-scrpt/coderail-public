import { defineFailure } from "@packages/bootstrap";
import type { AppHooks } from "@packages/bootstrap";
import { PgliteDataDirInUseError, PgliteLockLostError } from "./pglite-lock";

export const PGLITE_HOOKS = {
  onFailure: [
    defineFailure(PgliteDataDirInUseError, (error) => `PGLITE_DATA_DIR ${error.dataDir} is in use by another process — stop it first`),
    defineFailure(PgliteLockLostError, (error) => `PGLITE_DATA_DIR ${error.dataDir} lock was lost — stopping`),
  ],
} satisfies AppHooks;
