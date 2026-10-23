import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const WORKSPACE_ROOT = path.resolve(__dirname, "../../../..");
const NX_BIN = require.resolve("nx/bin/nx.js");
const NX_JSON = path.join(WORKSPACE_ROOT, "nx.json");
const NPM_PREFIX = "npm:";

const EDGES: Record<string, string[]> = {
  "@project/library": [
    "@project/core",
    "@project/identity",
    "@project/persistence-memory",
    "@project/transport-http",
  ],
  "@project/core": [],
  "@project/identity": [],
  "@project/transport-http": ["@project/core"],
  "@project/persistence-memory": ["@project/core"],
};

const TAGS: Record<string, string[]> = {
  "@project/library": ["type:app"],
  "@project/core": ["scope:core"],
  "@project/identity": ["scope:identity"],
  "@project/transport-http": ["scope:transport"],
  "@project/persistence-memory": ["scope:persistence"],
};

const CACHE: Record<string, Record<string, boolean>> = {
  "@project/library": { build: true, lint: true, test: false },
  "@project/core": { build: true, lint: true, test: false },
  "@project/identity": { build: true, lint: true },
  "@project/transport-http": { build: true, lint: true },
  "@project/persistence-memory": { build: true, lint: true, test: false },
};

const NX_SETTINGS: Record<string, boolean> = {
  neverConnectToCloud: true,
  useDaemonProcess: false,
  analytics: false,
};

const NX_FORBIDDEN_KEYS = ["nxCloudId", "nxCloudAccessToken"];

interface GraphNode {
  data: { tags?: string[]; targets?: Record<string, { cache?: boolean }> };
}

interface Graph {
  nodes: Record<string, GraphNode>;
  dependencies: Record<string, { target: string }[]>;
}

function sameSet(left: string[], right: string[]): boolean {
  const a = [...left].sort();
  const b = [...right].sort();
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

function readGraph(): Graph {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bookhub-graph-"));
  try {
    const file = path.join(dir, "graph.json");
    const run = spawnSync(process.execPath, [NX_BIN, "graph", `--file=${file}`], {
      cwd: WORKSPACE_ROOT,
      encoding: "utf8",
    });
    if (run.status !== 0) {
      throw new Error(`nx graph status=${run.status} ${run.stderr ?? ""}${run.error?.message ?? ""}`);
    }
    return (JSON.parse(fs.readFileSync(file, "utf8")) as { graph: Graph }).graph;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function checkGraph(graph: Graph, failures: string[]): number {
  const projects = Object.keys(graph.nodes).sort();
  if (!sameSet(projects, Object.keys(EDGES))) {
    failures.push(`projects expected=${Object.keys(EDGES).sort().join(",")} got=${projects.join(",")}`);
  }
  let edges = 0;
  for (const project of projects) {
    const got = (graph.dependencies[project] ?? [])
      .map((dependency) => dependency.target)
      .filter((target) => !target.startsWith(NPM_PREFIX) && target in graph.nodes);
    edges += got.length;
    const expected = EDGES[project] ?? [];
    for (const target of got.filter((item) => !expected.includes(item))) {
      failures.push(`extra edge ${project} -> ${target}`);
    }
    for (const target of expected.filter((item) => !got.includes(item))) {
      failures.push(`missing edge ${project} -> ${target}`);
    }
    const tags = (graph.nodes[project].data.tags ?? []).filter((tag) => !tag.startsWith(NPM_PREFIX));
    if (!sameSet(tags, TAGS[project] ?? [])) {
      failures.push(`tags ${project} expected=${(TAGS[project] ?? []).join(",")} got=${tags.join(",")}`);
    }
    const targets = graph.nodes[project].data.targets ?? {};
    const expectedCache = CACHE[project] ?? {};
    for (const [target, cache] of Object.entries(expectedCache)) {
      if (!(target in targets)) {
        failures.push(`missing target ${project}:${target}`);
      } else if (targets[target].cache !== cache) {
        failures.push(`cache ${project}:${target} expected=${cache} got=${targets[target].cache}`);
      }
    }
    if ("test" in targets && !("test" in expectedCache)) {
      failures.push(`extra target ${project}:test`);
    }
  }
  return edges;
}

function checkNxJson(failures: string[]): void {
  const nx = JSON.parse(fs.readFileSync(NX_JSON, "utf8")) as Record<string, unknown>;
  for (const [key, value] of Object.entries(NX_SETTINGS)) {
    if (nx[key] !== value) {
      failures.push(`nx.json ${key} expected=${value} got=${String(nx[key])}`);
    }
  }
  for (const key of NX_FORBIDDEN_KEYS.filter((item) => item in nx)) {
    failures.push(`nx.json cloud key ${key}`);
  }
}

function main(): void {
  const failures: string[] = [];
  let projects = 0;
  let edges = 0;
  try {
    const graph = readGraph();
    projects = Object.keys(graph.nodes).length;
    edges = checkGraph(graph, failures);
  } catch (error) {
    failures.push(error instanceof Error ? error.message : String(error));
  }
  checkNxJson(failures);
  if (failures.length === 0) {
    console.log(`WORKSPACE PASSED ${projects} projects ${edges} edges`);
    return;
  }
  for (const failure of failures) {
    console.log(`WORKSPACE FAILED ${failure}`);
  }
  process.exitCode = 1;
}

main();
