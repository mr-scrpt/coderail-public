import { ESLint } from "eslint";
import { beforeAll, expect, it } from "vitest";
import {
  WORKSPACE_ROOT,
  buildProjectGraph,
  caseNames,
  enterWorkspace,
  expectViolations,
  lintWorkspaceCase,
  violation,
} from "./support/eslint";
import type { Violation } from "./support/eslint";

const NX = "@nx/enforce-module-boundaries";

const CORE = "packages/core/src/boundary-case.ts";
const MEMORY = "packages/persistence/memory/src/boundary-case.ts";
const HTTP = "packages/transport/http/src/boundary-case.ts";
const BOOTSTRAP = "packages/bootstrap/src/boundary-case.ts";

const circular = (from: string, to: string): string =>
  `Circular dependency between "${from}" and "${to}" detected: ${from} -> ${to} -> ${from}`;
const ONLY = (scope: string, ...allowed: string[]): string =>
  `A project tagged with "scope:${scope}" can only depend on libs tagged with ${allowed.map((tag) => `"scope:${tag}"`).join(", ")}`;
const NOTHING = (scope: string): string => `A project tagged with "scope:${scope}" cannot depend on any libs with tags`;
const NOTHING_FROM_CORE = NOTHING("core");
const NOTHING_FROM_BOOTSTRAP = NOTHING("bootstrap");

const CASES: { name: string; expected: Violation[] }[] = [
  {
    name: "core-transport-http",
    expected: [violation(CORE, 1, NX, circular("@packages/core", "@packages/transport-http"))],
  },
  {
    name: "core-persistence-memory",
    expected: [violation(CORE, 1, NX, circular("@packages/core", "@packages/persistence-memory"))],
  },
  {
    name: "persistence-memory-transport-http",
    expected: [violation(MEMORY, 1, NX, ONLY("persistence", "core", "bootstrap"))],
  },
  {
    name: "transport-http-persistence-memory",
    expected: [violation(HTTP, 1, NX, ONLY("transport", "core"))],
  },
  {
    name: "package-library",
    expected: [
      violation(CORE, 1, NX, circular("@packages/core", "@apps/library")),
      violation(MEMORY, 1, NX, circular("@packages/persistence-memory", "@apps/library")),
      violation(HTTP, 1, NX, circular("@packages/transport-http", "@apps/library")),
    ],
  },
  {
    name: "package-identity",
    expected: [
      violation(CORE, 1, NX, NOTHING_FROM_CORE),
      violation(MEMORY, 1, NX, ONLY("persistence", "core", "bootstrap")),
      violation(HTTP, 1, NX, ONLY("transport", "core")),
    ],
  },
  {
    name: "bootstrap-core",
    expected: [violation(BOOTSTRAP, 1, NX, NOTHING_FROM_BOOTSTRAP)],
  },
  {
    name: "bootstrap-persistence-memory",
    expected: [violation(BOOTSTRAP, 1, NX, NOTHING_FROM_BOOTSTRAP)],
  },
  {
    name: "core-bootstrap",
    expected: [violation(CORE, 1, NX, NOTHING_FROM_CORE)],
  },
];

let eslint: ESLint;

beforeAll(async () => {
  enterWorkspace();
  await buildProjectGraph();
  eslint = new ESLint({ cwd: WORKSPACE_ROOT });
});

it("catalog of prohibitions, no extras", () => {
  expect(caseNames("workspace")).toEqual(CASES.map((item) => item.name).sort());
});

it.each(CASES)("$name", async ({ name, expected }) => {
  expectViolations(await lintWorkspaceCase(eslint, name), expected);
});
