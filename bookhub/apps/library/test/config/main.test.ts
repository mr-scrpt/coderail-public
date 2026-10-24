import { spawn, spawnSync } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { afterEach, expect, it } from "vitest";
import { envSchema, formatEnvError } from "@apps/library/bootstrap/config/env.schema-config";

// The built process, as it is launched by `pnpm start`; cwd is the root of the app.
const MAIN = fileURLToPath(new URL("../../dist/src/main.js", import.meta.url));
const APP_ROOT = fileURLToPath(new URL("../..", import.meta.url));
const STACK_FRAME = /^\s+at .+:\d+:\d+\)?$/m;
const START_TIMEOUT_MS = 10_000;

let child: ChildProcess | undefined;

afterEach(() => {
  if (child && child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
  child = undefined;
});

// The child process gets only PATH and the variables of the case: PERSISTENCE of the parent does not leak.
const envOf = (vars: Record<string, string>): NodeJS.ProcessEnv => ({ PATH: process.env.PATH, ...vars });

async function freePort(): Promise<number> {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  server.close();
  await once(server, "close");
  return port;
}

async function waitForStatus(url: string): Promise<number> {
  const deadline = Date.now() + START_TIMEOUT_MS;
  for (;;) {
    try {
      return (await fetch(url)).status;
    } catch (error) {
      if (Date.now() > deadline) throw error;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
}

// Configuration failure happens before Nest starts: exit code 1, stderr has only the schema text, no stack and no JSON.
it.each([
  ["missing persistence", { PORT: "3000" }],
  ["invalid port", { PORT: "abc", PERSISTENCE: "memory" }],
])("main refuses %s before Nest starts", (_name, vars) => {
  const parsed = envSchema.safeParse(vars);
  expect(parsed.success).toBe(false);
  if (parsed.success) return;

  const result = spawnSync("node", [MAIN], { cwd: APP_ROOT, env: envOf(vars), encoding: "utf8", timeout: START_TIMEOUT_MS });

  expect(result.status).toBe(1);
  expect(result.stdout).toBe("");
  expect(result.stderr).toBe(`${formatEnvError(parsed.error)}\n`);
  expect(result.stderr).not.toMatch(STACK_FRAME);
  expect(result.stderr).not.toContain("Error:");
});

it("main starts with PERSISTENCE=memory and stops on SIGTERM", async () => {
  const port = await freePort();
  const started = spawn("node", [MAIN], {
    cwd: APP_ROOT,
    env: envOf({ PERSISTENCE: "memory", PORT: String(port) }),
    stdio: "ignore",
  });
  child = started;

  expect(await waitForStatus(`http://127.0.0.1:${port}/nope`)).toBe(404);

  const exited = once(started, "exit");
  started.kill("SIGTERM");
  const [code] = await exited;
  expect(code).toBe(0);
}, 2 * START_TIMEOUT_MS);
