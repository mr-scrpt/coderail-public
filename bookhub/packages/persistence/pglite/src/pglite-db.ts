import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import type { PgliteTransaction as DrizzlePgliteTransaction } from "drizzle-orm/pglite/session";
import type { EmptyRelations } from "drizzle-orm/relations";
import { checkPageRequest, ok } from "@packages/core";
import type { Page, PageRequest, Result } from "@packages/core";
import { decodeOffsetToken, encodeOffsetToken } from "./page-token";
import { acquireDataDirLock, PGLITE_LOCK } from "./pglite-lock";
import { PgliteTable } from "./pglite-table";
import type { PgliteConstraints, PgliteIdTable, PgliteInsertRow } from "./pglite-table";

export const PGLITE_PERSISTENCE_OPTIONS = Symbol("PglitePersistenceOptions");

export const PGLITE_DB = Symbol("PgliteDb");

// A data folder without a lock: the database lives in process memory.
const MEMORY_DATA_DIR = "memory://";

export interface PglitePersistenceOptions {
  readonly errorDomain: string;
  readonly dataDir: string;
  readonly migrationsFolder: string;
  readonly onLockLost: (dataDir: string) => void;
}

export type PgliteRoot = PgliteDatabase<EmptyRelations>;

export type PgliteTx = DrizzlePgliteTransaction<EmptyRelations>;

export type PgliteExecutor = PgliteRoot | PgliteTx;

// The adapter builds the selection conditions and order; the storage only computes the page slice.
export interface PglitePageRead<R> {
  count(): Promise<number>;
  rows(limit: number, offset: number): Promise<R[]>;
}

export interface PgliteFrame {
  readonly tx: PgliteTx;
  readonly kind: "read" | "write";
  open: boolean;
}

export class PgliteDb {
  private readonly frames = new AsyncLocalStorage<PgliteFrame>();
  private closing: Promise<void> | undefined;

  private constructor(
    private readonly client: PGlite,
    readonly root: PgliteRoot,
    readonly errorDomain: string,
    private readonly unlock: () => Promise<void>,
  ) {}

  static async open(options: PglitePersistenceOptions): Promise<PgliteDb> {
    const unlock = options.dataDir.startsWith(MEMORY_DATA_DIR) ? async () => undefined : await lockDataDir(options);
    try {
      const client = new PGlite(options.dataDir);
      await client.waitReady;
      return new PgliteDb(client, drizzle({ client }), options.errorDomain, unlock);
    } catch (error) {
      await unlock();
      throw error;
    }
  }

  // PGlite has one connection: from inside an open block, a query through root waits forever for the block to end.
  current(): PgliteExecutor {
    return this.openFrame()?.tx ?? this.root;
  }

  table<T extends PgliteIdTable>(table: T, constraints: PgliteConstraints<PgliteInsertRow<T>>): PgliteTable<T> {
    return new PgliteTable(this, table, constraints);
  }

  async readPage<R, V>(page: PageRequest, read: PglitePageRead<R>, project: (row: R) => V): Promise<Result<Page<V>>> {
    const checked = checkPageRequest(page, this.errorDomain, decodeOffsetToken);
    if (!checked.ok) {
      return checked;
    }
    const offset = checked.value + page.skip;
    const next = offset + page.pageSize;
    const rows = await read.rows(page.pageSize, offset);
    const total = await read.count();
    return ok({
      items: rows.map((row) => project(row)),
      nextPageToken: next < total ? encodeOffsetToken(next) : "",
      totalSize: total,
    });
  }

  openFrame(): PgliteFrame | undefined {
    const frame = this.frames.getStore();
    return frame?.open === true ? frame : undefined;
  }

  inFrame<T>(frame: PgliteFrame, work: () => T): T {
    return this.frames.run(frame, work);
  }

  close(): Promise<void> {
    this.closing ??= this.shutdown();
    return this.closing;
  }

  private async shutdown(): Promise<void> {
    try {
      await this.client.close();
    } finally {
      await this.unlock();
    }
  }
}

async function lockDataDir(options: PglitePersistenceOptions): Promise<() => Promise<void>> {
  let lost = false;
  const release = await acquireDataDirLock(options.dataDir, {
    ...PGLITE_LOCK,
    onLost: () => {
      lost = true;
      options.onLockLost(options.dataDir);
    },
  });
  // proper-lockfile no longer holds a lost lock, and there is nothing to release.
  return async () => {
    if (!lost) {
      await release();
    }
  };
}
