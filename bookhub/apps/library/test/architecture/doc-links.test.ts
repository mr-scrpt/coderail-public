import * as fs from "node:fs";
import * as path from "node:path";
import { remark } from "remark";
import remarkValidateLinks from "remark-validate-links";
import { VFile } from "vfile";
import { expect, it } from "vitest";
import { caseNames } from "./support/eslint";

// The repository root is the same as in .remarkrc.mjs of the lint:docs task (D096).
const REPO_ROOT = path.resolve(import.meta.dirname, "../../../../..");
const CASES_ROOT = path.resolve(import.meta.dirname, "cases/docs");
const MISSING_FILE = "missing-file";

interface Missing {
  line: number;
  column: number;
  // The remark message text: the path is named as it is written in the link.
  reason: string;
}

// The same samples as in the former hand-written path check (D090): a broken path on line 5 of each doc.md.
const cannotFind = (target: string): string => `Cannot find file \`${target}\``;

const CASES: { name: string; expected: Missing[] }[] = [
  {
    name: "missing-file",
    expected: [{ line: 5, column: 17, reason: cannotFind("../../../../../../../packages/vanished/src/index.ts") }],
  },
  { name: "missing-link", expected: [{ line: 5, column: 43, reason: cannotFind("../gone/notes.md") }] },
  {
    name: "missing-ts",
    expected: [
      { line: 5, column: 15, reason: cannotFind("../../../../../src/modules/book/application/book.vanished-handler.ts") },
    ],
  },
];

async function missingIn(name: string): Promise<Missing[]> {
  const file = path.join(CASES_ROOT, name, "doc.md");
  const vfile = new VFile({ path: file, value: fs.readFileSync(file, "utf8") });
  await remark().use(remarkValidateLinks, { repository: false, root: REPO_ROOT }).process(vfile);
  return vfile.messages.map((message) => {
    expect(message.ruleId, message.reason).toBe(MISSING_FILE);
    return { line: message.line ?? 0, column: message.column ?? 0, reason: message.reason };
  });
}

it("a directory per sample, no extras", () => {
  expect(caseNames("docs")).toEqual(CASES.map((item) => item.name).sort());
});

// Zero messages where a broken link is expected is a failure, not a silent success.
it.each(CASES)("$name", async ({ name, expected }) => {
  const got = await missingIn(name);
  expect(got.length, "the sample produced no messages at all").toBeGreaterThan(0);
  expect(got).toEqual(expected);
});
