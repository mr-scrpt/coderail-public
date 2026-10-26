import { ESLint } from "eslint";
import { beforeAll, expect, it } from "vitest";
import { WORKSPACE_ROOT, caseNames, enterWorkspace, expectViolations, lintCommentCase, violation } from "./support/eslint";
import type { Violation } from "./support/eslint";

const NO_COMMENTS = "local/no-comments";
const COMMENT = "no-comments:";

const CASES: { name: string; expected: Violation[] }[] = [
  {
    name: "line",
    expected: [violation("sample.ts", 1, NO_COMMENTS, COMMENT), violation("sample.ts", 2, NO_COMMENTS, COMMENT)],
  },
  {
    name: "block",
    expected: [violation("sample.ts", 1, NO_COMMENTS, COMMENT), violation("sample.ts", 5, NO_COMMENTS, COMMENT)],
  },
  {
    name: "directive",
    expected: [violation("sample.ts", 12, NO_COMMENTS, COMMENT)],
  },
  {
    name: "extensions",
    expected: [violation("sample.mjs", 1, NO_COMMENTS, COMMENT), violation("sample.mts", 1, NO_COMMENTS, COMMENT)],
  },
];

let eslint: ESLint;

beforeAll(() => {
  enterWorkspace();
  eslint = new ESLint({
    cwd: WORKSPACE_ROOT,
    ignore: false,
    overrideConfig: { rules: { "@nx/enforce-module-boundaries": "off" } },
  });
});

it("a directory per case, no extras", () => {
  expect(caseNames("comments")).toEqual(CASES.map((item) => item.name).sort());
});

it.each(CASES)("$name", async ({ name, expected }) => {
  expectViolations(await lintCommentCase(eslint, name), expected);
});
