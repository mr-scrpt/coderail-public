import { AsyncLocalStorage } from "node:async_hooks";
import { drizzle } from "drizzle-orm/node-postgres";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { NodePgTransaction } from "drizzle-orm/node-postgres/session";
import type { EmptyRelations } from "drizzle-orm/relations";
import { Pool } from "pg";
import type { PoolClient } from "pg";
import { checkPageRequest, ok } from "@packages/core";
import type { Page, PageRequest, Result } from "@packages/core";
import { decodeOffsetToken, encodeOffsetToken } from "./page-token";
import { PostgresTable } from "./postgres-table";
import type { PostgresConstraints, PostgresIdTable, PostgresInsertRow } from "./postgres-table";

export const POSTGRES_PERSISTENCE_OPTIONS = Symbol("PostgresPersistenceOptions");

export const POSTGRES_DB = Symbol("PostgresDb");

// Pool and connection time: Nomulus core/src/main/java/google/registry/config/files/default-config.yaml:230-238
// (hikariMaximumPoolSize, hikariConnectionTimeout, hikariIdleTimeout); query time: GitLab doc/development/migration_style_guide.md:333.
export const POSTGRES_POOL = {
  max: 40,
  connectionTimeoutMs: 20_000,
  idleTimeoutMs: 300_000,
  statementTimeoutMs: 15_000,
} as const;

// Codes with which the server refused the connection: no address, no response, wrong password (28P01), no database (3D000).
const UNREACHABLE_CODES: ReadonlySet<string> = new Set(["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "28P01", "3D000"]);
// pg reports an expired connection time without a code, only as text.
const CONNECT_TIMEOUT_MESSAGES: ReadonlySet<string> = new Set([
  "Connection terminated due to connection timeout",
  "timeout exceeded when trying to connect",
]);

export interface PostgresPersistenceOptions {
  readonly errorDomain: string;
  readonly databaseUrl: string;
  readonly migrationsFolder: string;
}

export type PostgresRoot = NodePgDatabase<EmptyRelations>;

export type PostgresTx = NodePgTransaction<EmptyRelations>;

export type PostgresExecutor = PostgresRoot | PostgresTx;

// The adapter builds the selection conditions and order; the storage only computes the page slice.
export interface PostgresPageRead<R> {
  count(): Promise<number>;
  rows(limit: number, offset: number): Promise<R[]>;
}

export interface PostgresFrame {
  readonly tx: PostgresTx;
  readonly kind: "read" | "write";
  open: boolean;
}

// The address and password do not get into the text: they are known only to whoever passed the address.
export class PostgresUnavailableError extends Error {
  constructor(readonly code: string) {
    super(`Postgres is unreachable (${code})`);
    this.name = "PostgresUnavailableError";
  }
}

export class PostgresDb {
  private readonly frames = new AsyncLocalStorage<PostgresFrame>();
  private closing: Promise<void> | undefined;

  private constructor(
    private readonly pool: Pool,
    readonly root: PostgresRoot,
    readonly errorDomain: string,
  ) {}

  static async open(options: PostgresPersistenceOptions): Promise<PostgresDb> {
    const pool = new Pool({
      connectionString: options.databaseUrl,
      max: POSTGRES_POOL.max,
      connectionTimeoutMillis: POSTGRES_POOL.connectionTimeoutMs,
      idleTimeoutMillis: POSTGRES_POOL.idleTimeoutMs,
      statement_timeout: POSTGRES_POOL.statementTimeoutMs,
    });
    // The pool removes a failed idle connection by itself; without a listener Node would end the process on the error event.
    pool.on("error", () => undefined);
    try {
      await pool.query("select 1");
    } catch (error) {
      await pool.end();
      const code = unreachableCode(error);
      throw code === undefined ? error : new PostgresUnavailableError(code);
    }
    return new PostgresDb(pool, drizzle({ client: pool }), options.errorDomain);
  }

  current(): PostgresExecutor {
    return this.openFrame()?.tx ?? this.root;
  }

  table<T extends PostgresIdTable>(table: T, constraints: PostgresConstraints<PostgresInsertRow<T>>): PostgresTable<T> {
    return new PostgresTable(this, table, constraints);
  }

  async readPage<R, V>(page: PageRequest, read: PostgresPageRead<R>, project: (row: R) => V): Promise<Result<Page<V>>> {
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

  openFrame(): PostgresFrame | undefined {
    const frame = this.frames.getStore();
    return frame?.open === true ? frame : undefined;
  }

  inFrame<T>(frame: PostgresFrame, work: () => T): T {
    return this.frames.run(frame, work);
  }

  // Its own pool connection for the whole run: a session lock (pg_advisory_lock) lives on a single connection.
  async dedicated<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    // A connection is not returned to the pool after an error: a lock or an aborted transaction could remain on it.
    let broken = true;
    try {
      const result = await work(client);
      broken = false;
      return result;
    } finally {
      client.release(broken);
    }
  }

  close(): Promise<void> {
    this.closing ??= this.pool.end();
    return this.closing;
  }
}

export function unreachableCode(error: unknown): string | undefined {
  if (!(error instanceof Error)) {
    return undefined;
  }
  const { code } = error as { code?: unknown };
  if (typeof code === "string" && UNREACHABLE_CODES.has(code)) {
    return code;
  }
  return CONNECT_TIMEOUT_MESSAGES.has(error.message) ? "ETIMEDOUT" : undefined;
}
