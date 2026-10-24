import { readRunEnv, runDatabases, sameDatabase } from "../../support/postgres-run";
import { freePort } from "./process";

// URL password pointing at a closed port: it must not appear in the failure text.
export const CLOSED_PORT_PASSWORD = "closed-port-secret";

export interface RunDatabase {
  // Under the migrations role: this is how the one-off migrate service gets it.
  readonly migrationUrl: string;
  // Under the app role: this is how main gets it.
  readonly appUrl: string;
}

// Own run database per case: the privileges from database-grants.sql are already granted, migrations are not yet applied.
export async function emptyDatabase(): Promise<RunDatabase> {
  const env = readRunEnv();
  const migrationUrl = await (await runDatabases()).empty(env.MIGRATION_DATABASE_URL);
  return { migrationUrl, appUrl: sameDatabase(env.DATABASE_URL, migrationUrl) };
}

// An address nobody listens on: Docker is not needed for it.
export async function closedPortUrl(): Promise<string> {
  return `postgres://library_app:${CLOSED_PORT_PASSWORD}@127.0.0.1:${await freePort()}/library`;
}
