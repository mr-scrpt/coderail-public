import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { lock } from "proper-lockfile";

// The lock lives while its holder updates the directory mtime every updateMs; a directory older than staleMs is taken by the next one.
export const PGLITE_LOCK = { staleMs: 10_000, updateMs: 2_000 } as const;

export interface DataDirLockOptions {
  readonly staleMs: number;
  readonly updateMs: number;
  readonly onLost: (error: Error) => void;
}

export class PgliteDataDirInUseError extends Error {
  constructor(readonly dataDir: string) {
    super(`data directory ${dataDir} is locked by another process`);
    this.name = "PgliteDataDirInUseError";
  }
}

// The lock directory sits next to the data folder, so the folder may not exist yet, and the parent is created here.
export async function acquireDataDirLock(dataDir: string, options: DataDirLockOptions): Promise<() => Promise<void>> {
  const target = resolve(dataDir);
  await mkdir(dirname(target), { recursive: true });
  try {
    return await lock(target, {
      stale: options.staleMs,
      update: options.updateMs,
      retries: 0,
      realpath: false,
      lockfilePath: `${target}.lock`,
      onCompromised: options.onLost,
    });
  } catch (error) {
    if (isLocked(error)) {
      throw new PgliteDataDirInUseError(dataDir);
    }
    throw error;
  }
}

function isLocked(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ELOCKED";
}
