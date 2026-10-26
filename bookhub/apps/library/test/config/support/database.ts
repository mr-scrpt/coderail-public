import { readRunEnv, runDatabases, sameDatabase } from "../../support/postgres-run";
import { freePort } from "./process";

export const CLOSED_PORT_PASSWORD = "closed-port-secret";

export interface RunDatabase {
  readonly migrationUrl: string;
  readonly appUrl: string;
}

export async function emptyDatabase(): Promise<RunDatabase> {
  const env = readRunEnv();
  const migrationUrl = await (await runDatabases()).empty(env.MIGRATION_DATABASE_URL);
  return { migrationUrl, appUrl: sameDatabase(env.DATABASE_URL, migrationUrl) };
}

export async function closedPortUrl(): Promise<string> {
  return `postgres://library_app:${CLOSED_PORT_PASSWORD}@127.0.0.1:${await freePort()}/library`;
}
