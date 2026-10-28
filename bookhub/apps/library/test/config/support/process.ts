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
import type { PERSISTENCE_MIGRATIONS } from "@apps/library/bootstrap/config/persistence.constant-tuning";

export const MAIN = fileURLToPath(new URL("../../../dist/src/main.js", import.meta.url));
export const MIGRATE = fileURLToPath(new URL("../../../dist/src/migrate.js", import.meta.url));
const APP_ROOT = fileURLToPath(new URL("../../..", import.meta.url));
export const STACK_FRAME = /^\s+at .+:\d+:\d+\)?$/m;
export const START_TIMEOUT_MS = 10_000;

const running = new Set<ChildProcess>();
const tempDirs = new Set<string>();

export const envOf = (vars: Record<string, string>): NodeJS.ProcessEnv => ({ PATH: process.env.PATH, ...vars });

export const localMigrations = (kind: keyof typeof PERSISTENCE_MIGRATIONS): readonly string[] =>
  readMigrationFiles({ migrationsFolder: fileURLToPath(new URL(`../../../dist/migrations/${kind}`, import.meta.url)) }).map(
    (file) => file.name,
  );

export function runSync(script: string, vars: Record<string, string>): SpawnSyncReturns<string> {
  return spawnSync("node", [script], { cwd: APP_ROOT, env: envOf(vars), encoding: "utf8", timeout: START_TIMEOUT_MS });
}

export function spawnApp(vars: Record<string, string>): ChildProcess {
  const started = spawn("node", [MAIN], { cwd: APP_ROOT, env: envOf(vars), stdio: "ignore" });
  running.add(started);
  return started;
}

export interface WatchedApp {
  readonly started: ChildProcess;
  readonly stderr: () => string;
}

export function spawnWatchedApp(vars: Record<string, string>): WatchedApp {
  const started = spawn("node", [MAIN], { cwd: APP_ROOT, env: envOf(vars), stdio: ["ignore", "ignore", "pipe"] });
  running.add(started);
  let stderr = "";
  started.stderr?.setEncoding("utf8").on("data", (chunk: string) => {
    stderr += chunk;
  });
  return { started, stderr: () => stderr };
}

export async function exitWithin(started: ChildProcess, timeoutMs: number): Promise<number | null> {
  const [code] = (await once(started, "close", { signal: AbortSignal.timeout(timeoutMs) })) as [number | null];
  return code;
}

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
