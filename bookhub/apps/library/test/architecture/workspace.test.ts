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

const circular = (from: string, to: string): string =>
  `Circular dependency between "${from}" and "${to}" detected: ${from} -> ${to} -> ${from}`;
const ONLY_CORE = (scope: string): string =>
  `A project tagged with "scope:${scope}" can only depend on libs tagged with "scope:core"`;
const NOTHING_FROM_CORE = 'A project tagged with "scope:core" cannot depend on any libs with tags';

// The same prohibitions and the same messages as in the goldens of the former hand-written parts boundary check (D089).
const CASES: { name: string; expected: Violation[] }[] = [
  {
    name: "core-transport-http",
    expected: [violation(CORE, 1, NX, circular("@project/core", "@project/transport-http"))],
  },
  {
    name: "core-persistence-memory",
    expected: [violation(CORE, 1, NX, circular("@project/core", "@project/persistence-memory"))],
  },
  {
    name: "persistence-memory-transport-http",
    expected: [violation(MEMORY, 1, NX, ONLY_CORE("persistence"))],
  },
  {
    name: "transport-http-persistence-memory",
    expected: [violation(HTTP, 1, NX, ONLY_CORE("transport"))],
  },
  {
    name: "package-library",
    expected: [
      violation(CORE, 1, NX, circular("@project/core", "@project/library")),
      violation(MEMORY, 1, NX, circular("@project/persistence-memory", "@project/library")),
      violation(HTTP, 1, NX, circular("@project/transport-http", "@project/library")),
    ],
  },
  {
    name: "package-identity",
    expected: [
      violation(CORE, 1, NX, NOTHING_FROM_CORE),
      violation(MEMORY, 1, NX, ONLY_CORE("persistence")),
      violation(HTTP, 1, NX, ONLY_CORE("transport")),
    ],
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
