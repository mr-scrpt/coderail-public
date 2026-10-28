import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { lock } from "proper-lockfile";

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

export class PgliteLockLostError extends Error {
  constructor(readonly dataDir: string) {
    super(`data directory ${dataDir} lost its lock`);
    this.name = "PgliteLockLostError";
  }
}

export function loseDataDirLock(dataDir: string): never {
  throw new PgliteLockLostError(dataDir);
}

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
