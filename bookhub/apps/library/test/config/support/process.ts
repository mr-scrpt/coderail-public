import { spawn, spawnSync } from "node:child_process";
import type { ChildProcess, SpawnSyncReturns } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readMigrationFiles } from "drizzle-orm/migrator";

// Built processes, as they are launched `pnpm start` and `pnpm db:migrate`; cwd is the root of the app.
export const MAIN = fileURLToPath(new URL("../../../dist/src/main.js", import.meta.url));
export const MIGRATE = fileURLToPath(new URL("../../../dist/src/migrate.js", import.meta.url));
const APP_ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const MIGRATIONS_FOLDER = fileURLToPath(new URL("../../../dist/migrations/pglite", import.meta.url));
export const STACK_FRAME = /^\s+at .+:\d+:\d+\)?$/m;
export const START_TIMEOUT_MS = 10_000;

const running = new Set<ChildProcess>();
const tempDirs = new Set<string>();

// The child process gets only PATH and the variables of the case: PERSISTENCE of the parent does not leak.
export const envOf = (vars: Record<string, string>): NodeJS.ProcessEnv => ({ PATH: process.env.PATH, ...vars });

// Names of local migrations, read the same way as the drizzle-orm migrator does.
export const localMigrations = (): readonly string[] =>
  readMigrationFiles({ migrationsFolder: MIGRATIONS_FOLDER }).map((file) => file.name);

export function runSync(script: string, vars: Record<string, string>): SpawnSyncReturns<string> {
  return spawnSync("node", [script], { cwd: APP_ROOT, env: envOf(vars), encoding: "utf8", timeout: START_TIMEOUT_MS });
}

export function spawnApp(vars: Record<string, string>): ChildProcess {
  const started = spawn("node", [MAIN], { cwd: APP_ROOT, env: envOf(vars), stdio: "ignore" });
  running.add(started);
  return started;
}

// Fresh data folder per case: the parent is a temporary directory, the folder itself does not exist yet.
export async function tempDataDir(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "library-config-"));
  tempDirs.add(root);
  return join(root, "data");
}

export async function cleanup(): Promise<void> {
  const alive = [...running].filter((started) => started.exitCode === null && started.signalCode === null);
  await Promise.all(
    alive.map((started) => {
      const exited = once(started, "exit");
      started.kill("SIGKILL");
      return exited;
    }),
  );
  running.clear();
  await Promise.all([...tempDirs].map((dir) => rm(dir, { recursive: true, force: true })));
  tempDirs.clear();
}

export async function freePort(): Promise<number> {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  server.close();
  await once(server, "close");
  return port;
}

// Response status of the running process; undefined means the process exited without ever responding.
export async function statusOf(started: ChildProcess, url: string): Promise<number | undefined> {
  const deadline = Date.now() + START_TIMEOUT_MS;
  for (;;) {
    if (started.exitCode !== null || started.signalCode !== null) return undefined;
    try {
      return (await fetch(url)).status;
    } catch (error) {
      if (Date.now() > deadline) throw error;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
}

export async function stop(started: ChildProcess, signal: NodeJS.Signals): Promise<number | null> {
  const exited = once(started, "exit");
  started.kill(signal);
  const [code] = (await exited) as [number | null];
  return code;
}
