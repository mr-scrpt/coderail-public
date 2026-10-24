import { randomBytes } from "node:crypto";
import { sql } from "drizzle-orm";
import { PostgresDb, PostgresUnavailableError } from "../postgres-db";
import { PostgresMigrations } from "../postgres-migrations";

// pg_database has no creation time, so the timestamp sits in the database name; databases older than an hour are left over from failed runs.
const ABANDONED_AFTER_MS = 60 * 60 * 1000;
const TEMPLATE_SUFFIX = "tpl";
const RANDOM_BYTES = 4;
// A database name in Postgres is at most 63 bytes: the prefix, the timestamp, the random part and the clone number must fit.
const PREFIX_PATTERN = /^[a-z][a-z0-9_]{0,29}$/;
// Harness errors do not belong to any product scope.
const RUN_ERROR_DOMAIN = "testing";

export interface PostgresRunDatabasesOptions {
  // The address of a role with CREATEDB; run databases are created, prepared and dropped from it.
  readonly adminUrl: string;
  // The name of the environment variable with adminUrl: it goes into the error text instead of the address itself.
  readonly adminVariable: string;
  readonly prefix: string;
  // Runs in every new database before migrations, for example the schema grants file.
  readonly prepareSql: string;
  readonly migrationsFolder: string;
}

// A separate database for each run (D104): a run template with migrations, plus CREATE DATABASE … TEMPLATE clones.
export class PostgresRunDatabases {
  private readonly created: string[] = [];
  private clones = 0;

  private constructor(
    private readonly admin: PostgresDb,
    private readonly options: PostgresRunDatabasesOptions,
    private readonly run: string,
  ) {}

  static async open(options: PostgresRunDatabasesOptions): Promise<PostgresRunDatabases> {
    if (!PREFIX_PATTERN.test(options.prefix)) {
      throw new Error(`run database prefix ${options.prefix} must match ${PREFIX_PATTERN.source}`);
    }
    const admin = await openAdmin(options);
    const run = `${options.prefix}_${Date.now()}_${randomBytes(RANDOM_BYTES).toString("hex")}`;
    const databases = new PostgresRunDatabases(admin, options, run);
    try {
      await databases.dropAbandoned();
      await databases.prepare(databases.template, true);
      return databases;
    } catch (error) {
      await databases.close();
      throw error;
    }
  }

  // A database with all migrations applied: a clone of the run template.
  async clone(url: string): Promise<string> {
    const name = this.nextName();
    await this.admin.root.execute(sql`create database ${sql.identifier(name)} template ${sql.identifier(this.template)}`);
    this.created.push(name);
    return withDatabase(url, name);
  }

  // A database with prepareSql but without migrations: used to test that migrations apply.
  async empty(url: string): Promise<string> {
    const name = this.nextName();
    await this.prepare(name, false);
    return withDatabase(url, name);
  }

  async close(): Promise<void> {
    try {
      await this.dropAll(this.created.splice(0));
    } finally {
      await this.admin.close();
    }
  }

  private get template(): string {
    return `${this.run}_${TEMPLATE_SUFFIX}`;
  }

  private nextName(): string {
    this.clones += 1;
    return `${this.run}_${this.clones}`;
  }

  // The template is prepared through its own pool and closes it: CREATE DATABASE … TEMPLATE does not proceed while there are connections to the template.
  private async prepare(name: string, migrated: boolean): Promise<void> {
    await this.admin.root.execute(sql`create database ${sql.identifier(name)}`);
    this.created.push(name);
    const options = {
      errorDomain: RUN_ERROR_DOMAIN,
      databaseUrl: withDatabase(this.options.adminUrl, name),
      migrationsFolder: this.options.migrationsFolder,
    };
    const db = await PostgresDb.open(options);
    try {
      await db.dedicated((client) => client.query(this.options.prepareSql));
      if (migrated) {
        await new PostgresMigrations(db, options).apply();
      }
    } finally {
      await db.close();
    }
  }

  private async dropAbandoned(): Promise<void> {
    const found = await this.admin.root.execute<{ datname: string }>(sql`select datname from pg_database`);
    const stamp = new RegExp(`^${this.options.prefix}_(\\d+)_`);
    const abandonedBefore = Date.now() - ABANDONED_AFTER_MS;
    const abandoned = found.rows.flatMap(({ datname }) => {
      const created = stamp.exec(datname)?.[1];
      return created !== undefined && Number(created) < abandonedBefore ? [datname] : [];
    });
    await this.dropAll(abandoned);
  }

  // DROP DATABASE waits until all server sessions accept its signal, so the databases are dropped concurrently rather than one by one.
  private async dropAll(names: readonly string[]): Promise<void> {
    await Promise.all(
      names.map((name) => this.admin.root.execute(sql`drop database if exists ${sql.identifier(name)} with (force)`)),
    );
  }
}

async function openAdmin(options: PostgresRunDatabasesOptions): Promise<PostgresDb> {
  try {
    return await PostgresDb.open({
      errorDomain: RUN_ERROR_DOMAIN,
      databaseUrl: options.adminUrl,
      migrationsFolder: options.migrationsFolder,
    });
  } catch (error) {
    if (error instanceof PostgresUnavailableError) {
      throw new Error(`Postgres at ${options.adminVariable} is unreachable — start it: docker compose --profile native up -d`);
    }
    throw error;
  }
}

function withDatabase(url: string, name: string): string {
  const parsed = new URL(url);
  parsed.pathname = `/${name}`;
  return parsed.toString();
}
