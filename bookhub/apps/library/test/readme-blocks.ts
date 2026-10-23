import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { pathToFileURL } from "node:url";

interface Runner {
  part: string;
  file: string;
  env: Record<string, string>;
}

interface Block {
  name: string;
  line: number;
  inline: boolean;
  content: string;
  start: number;
  end: number;
}

interface Parsed {
  lines: string[];
  blocks: Block[];
  problems: string[];
}

interface Smoke {
  total: number;
  cases: string[];
}

interface Part {
  name: string;
  dir: string;
  tags: string[];
  description: string;
}

interface DepConstraint {
  sourceTag: string;
  onlyDependOnLibsWithTags?: string[];
  notDependOnLibsWithTags?: string[];
}

const REPO_ROOT = path.resolve(__dirname, "../../../../..");
const SRC_ROOT = "bookhub/apps/library/src";
const TEST_ROOT = "bookhub/apps/library/test";
const DEFAULT_FILES = ["bookhub/README.md", "bookhub/apps/library/README.md"];
const WRITE_FLAG = "--write";

const RUNNERS: Record<string, Runner> = {
  "library/check-imports": { part: "bookhub/apps/library", file: "check-imports", env: {} },
  "library/check-import-cases": { part: "bookhub/apps/library", file: "check-import-cases", env: {} },
  "library/check-boundary-cases": { part: "bookhub/apps/library", file: "check-boundary-cases", env: {} },
  "library/check-workspace": { part: "bookhub/apps/library", file: "check-workspace", env: {} },
  "library/check-machinery": { part: "bookhub/apps/library", file: "check-machinery", env: {} },
  "library/smoke": { part: "bookhub/apps/library", file: "smoke", env: { PORT: "0" } },
  "core/check-pipeline": { part: "bookhub/packages/core", file: "check-pipeline", env: {} },
  "persistence-memory/check-machinery": {
    part: "bookhub/packages/persistence/memory",
    file: "check-machinery",
    env: {},
  },
};

const SMOKE_RUNNER = "library/smoke";
const TREE_BLOCKS = ["src-count", "kind-count", "kind-file-count", "outside-count", "test-count", "kind-tally"];
const SMOKE_BLOCKS = ["smoke-total"];
const KIND_MEMBERS = "kind-members:";
const PASSED = "passed:";
const SMOKE_CASES = "smoke-cases:";
const PARTS = "parts";
const APPS_ROOT = "bookhub/apps";
const PACKAGES_ROOT = "bookhub/packages";
const PARTS_SKIPPED = ["node_modules", "dist"];
const MANIFEST = "package.json";
const ESLINT_CONFIG = "bookhub/eslint.config.mjs";
const BOUNDARY_RULE = "@nx/enforce-module-boundaries";
const ANY_TAG = "*";
const MARKER = /<!-- (\/?)generated:(\S+) -->/g;
const PASSED_LINE = /^[A-Z][A-Z ]* PASSED \S/;
const SMOKE_CASE_LINE = /^SMOKE (\d+) (.+) OK$/;
const SMOKE_TOTAL_LINE = /^SMOKE PASSED (\d+)\/(\d+)$/;

function fromRoot(absolute: string): string {
  return path.relative(REPO_ROOT, absolute).split(path.sep).join("/");
}

function collectTs(dir: string): string[] {
  const found: string[] = [];
  for (const entry of fs.readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true })) {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      found.push(...collectTs(relative));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      found.push(relative);
    }
  }
  return found;
}

// The kind is the second-to-last dot-separated element of the name; *.module.ts and a name without a compound part are not kinds.
function kindOf(file: string): string {
  const parts = path.posix.basename(file).split(".");
  if (parts.length < 3 || parts[parts.length - 2] === "module") {
    return "";
  }
  return parts[parts.length - 2];
}

class Tree {
  readonly src = collectTs(SRC_ROOT).sort();
  readonly kinds = new Map<string, string[]>();
  readonly outside: string[] = [];
  readonly tests = fs
    .readdirSync(path.join(REPO_ROOT, TEST_ROOT), { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => entry.name);

  constructor() {
    for (const file of this.src) {
      const kind = kindOf(file);
      if (kind === "") {
        this.outside.push(file);
        continue;
      }
      this.kinds.set(kind, [...(this.kinds.get(kind) ?? []), file]);
    }
  }

  kindFileCount(): number {
    return this.src.length - this.outside.length;
  }
}

class Sources {
  private tree: Tree | undefined;
  private readonly runs = new Map<string, string[] | string>();
  private table: string | string[] | undefined;

  // Table of parts or failure lines; the ESLint config is an ESM module, so it is loaded in advance and once.
  async loadParts(): Promise<void> {
    this.table ??= await partsTable();
  }

  parts(): string {
    if (this.table === undefined || typeof this.table !== "string") {
      throw new SourceFailure(this.table ?? `README SOURCE FAILED ${PARTS} not-loaded`);
    }
    return this.table;
  }

  liveTree(): Tree {
    this.tree ??= new Tree();
    return this.tree;
  }

  // Runner output lines or the failure text; the runner goes at most once per launch.
  output(runner: string): string[] | string {
    const cached = this.runs.get(runner);
    if (cached !== undefined) {
      return cached;
    }
    const spec = RUNNERS[runner];
    const run = spawnSync(process.execPath, [`dist/test/${spec.file}.js`], {
      cwd: path.join(REPO_ROOT, spec.part),
      env: { ...process.env, NO_COLOR: "1", ...spec.env },
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    const lines = (run.stdout ?? "").split("\n").map((line) => line.trim());
    const passed = lines.filter((line) => PASSED_LINE.test(line));
    const failed = `README SOURCE FAILED ${runner} exit=${run.status ?? run.signal}`;
    const result = run.status === 0 && passed.length > 0 ? lines : failed;
    this.runs.set(runner, result);
    return result;
  }

  passed(runner: string): string {
    const lines = this.output(runner);
    if (typeof lines === "string") {
      throw new SourceFailure(lines);
    }
    const passed = lines.filter((line) => PASSED_LINE.test(line));
    return passed[passed.length - 1];
  }

  smoke(): Smoke {
    const lines = this.output(SMOKE_RUNNER);
    if (typeof lines === "string") {
      throw new SourceFailure(lines);
    }
    const cases: string[] = [];
    let total = 0;
    for (const line of lines) {
      const testCase = SMOKE_CASE_LINE.exec(line);
      if (testCase !== null) {
        cases[Number(testCase[1]) - 1] = testCase[2];
      }
      const summary = SMOKE_TOTAL_LINE.exec(line);
      if (summary !== null) {
        total = Number(summary[2]);
      }
    }
    if (total === 0) {
      throw new SourceFailure(`README SOURCE FAILED ${SMOKE_RUNNER} exit=0`);
    }
    return { total, cases };
  }
}

class SourceFailure extends Error {
  readonly problems: string[];

  constructor(problems: string | string[]) {
    const list = typeof problems === "string" ? [problems] : problems;
    super(list.join("\n"));
    this.problems = list;
  }
}

// Parts directories: direct children of apps/ and any directory under packages/ with a package.json, as in pnpm-workspace.yaml.
function partDirs(dir: string, deep: boolean): string[] {
  const found: string[] = [];
  for (const entry of fs.readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true })) {
    if (!entry.isDirectory() || PARTS_SKIPPED.includes(entry.name)) {
      continue;
    }
    const relative = `${dir}/${entry.name}`;
    if (fs.existsSync(path.join(REPO_ROOT, relative, MANIFEST))) {
      found.push(relative);
    }
    if (deep) {
      found.push(...partDirs(relative, deep));
    }
  }
  return found.sort();
}

function strings(value: unknown): string[] | null {
  return Array.isArray(value) && value.every((item) => typeof item === "string") ? value : null;
}

function readPart(dir: string, problems: string[]): Part | null {
  let manifest: Record<string, unknown>;
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, dir, MANIFEST), "utf8")) as Record<string, unknown>;
  } catch {
    problems.push(`README SOURCE FAILED ${PARTS} ${dir}/${MANIFEST}`);
    return null;
  }
  const nx = (manifest.nx ?? {}) as Record<string, unknown>;
  const tags = strings(nx.tags) ?? [];
  const fields: [string, boolean][] = [
    ["name", typeof manifest.name === "string" && manifest.name !== ""],
    ["description", typeof manifest.description === "string" && manifest.description.trim() !== ""],
    ["nx.tags", tags.length > 0],
  ];
  const incomplete = fields.filter(([, present]) => !present).map(([field]) => field);
  problems.push(...incomplete.map((field) => `README PART INCOMPLETE ${dir} ${field}`));
  if (incomplete.length > 0) {
    return null;
  }
  return { name: String(manifest.name), dir, tags, description: String(manifest.description).trim() };
}

async function depConstraints(): Promise<DepConstraint[] | string> {
  let config: unknown;
  try {
    config = ((await import(pathToFileURL(path.join(REPO_ROOT, ESLINT_CONFIG)).href)) as { default: unknown }).default;
  } catch {
    return `README SOURCE FAILED ${PARTS} ${ESLINT_CONFIG} import`;
  }
  const entries = Array.isArray(config) ? (config as { rules?: Record<string, unknown> }[]) : [];
  const rule = entries.map((entry) => entry.rules?.[BOUNDARY_RULE]).find((value) => value !== undefined);
  const options = Array.isArray(rule) ? (rule[1] as { depConstraints?: unknown } | undefined) : undefined;
  const constraints = options?.depConstraints;
  if (!Array.isArray(constraints)) {
    return `README SOURCE FAILED ${PARTS} ${ESLINT_CONFIG} ${BOUNDARY_RULE}`;
  }
  return constraints as DepConstraint[];
}

function hasAny(tags: string[], wanted: string[]): boolean {
  return wanted.includes(ANY_TAG) || tags.some((tag) => wanted.includes(tag));
}

// A part may depend on another one if that one passes every rule labeled with the part; if there is no rule, on none.
function allowedTargets(part: Part, parts: Part[], constraints: DepConstraint[]): Part[] {
  const applicable = constraints.filter(
    (constraint) => constraint.sourceTag === ANY_TAG || part.tags.includes(constraint.sourceTag),
  );
  if (applicable.length === 0) {
    return [];
  }
  return parts.filter(
    (target) =>
      target !== part &&
      applicable.every(
        (constraint) =>
          hasAny(target.tags, constraint.onlyDependOnLibsWithTags ?? [ANY_TAG]) &&
          !target.tags.some((tag) => (constraint.notDependOnLibsWithTags ?? []).includes(tag)),
      ),
  );
}

async function partsTable(): Promise<string | string[]> {
  const problems: string[] = [];
  const dirs = [...partDirs(APPS_ROOT, false), ...partDirs(PACKAGES_ROOT, true)];
  const parts = dirs.map((dir) => readPart(dir, problems)).filter((part): part is Part => part !== null);
  const constraints = await depConstraints();
  if (typeof constraints === "string") {
    problems.push(constraints);
  }
  if (problems.length > 0 || typeof constraints === "string") {
    return problems;
  }
  const rows = parts.map((part) => {
    const targets = allowedTargets(part, parts, constraints).map((target) => code(target.name));
    const cells = [
      code(part.name),
      code(`${part.dir}/`),
      part.tags.map(code).join(", "),
      targets.length > 0 ? targets.join(", ") : "—",
      part.description.replace(/\|/g, "\\|"),
    ];
    return `| ${cells.join(" | ")} |`;
  });
  return ["| Part | Path | Tag | Can depend on | What is inside |", "|---|---|---|---|---|", ...rows].join("\n");
}

function smokeRange(name: string): [number, number] | null {
  const match = /^(\d+)-(\d+)$/.exec(name.slice(SMOKE_CASES.length));
  if (match === null) {
    return null;
  }
  const from = Number(match[1]);
  const to = Number(match[2]);
  return from >= 1 && from <= to ? [from, to] : null;
}

function known(name: string): boolean {
  if (TREE_BLOCKS.includes(name) || SMOKE_BLOCKS.includes(name) || name === PARTS) {
    return true;
  }
  if (name.startsWith(KIND_MEMBERS)) {
    return name.length > KIND_MEMBERS.length;
  }
  if (name.startsWith(PASSED)) {
    return RUNNERS[name.slice(PASSED.length)] !== undefined;
  }
  if (name.startsWith(SMOKE_CASES)) {
    return smokeRange(name) !== null;
  }
  return false;
}

function parse(file: string, text: string): Parsed {
  const lines = text.split("\n");
  const blocks: Block[] = [];
  const problems: string[] = [];
  const add = (block: Block): void => {
    if (known(block.name)) {
      blocks.push(block);
    } else {
      problems.push(`README BLOCK UNKNOWN ${file}:${block.line} ${block.name}`);
    }
  };
  let open: { name: string; line: number } | null = null;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (open !== null) {
      if (line.trim() === closing(open.name)) {
        const content = lines.slice(open.line, index).join("\n");
        add({ name: open.name, line: open.line, inline: false, content, start: open.line, end: index });
        open = null;
        continue;
      }
      if (!line.includes("generated:")) {
        continue;
      }
      problems.push(`README BLOCK UNCLOSED ${file}:${open.line} ${open.name}`);
      open = null;
    }
    let from = 0;
    for (const marker of line.matchAll(MARKER)) {
      const at = marker.index ?? 0;
      if (at < from) {
        continue;
      }
      const name = marker[2];
      const contentStart = at + marker[0].length;
      const close = marker[1] === "/" ? -1 : line.indexOf(closing(name), contentStart);
      if (close >= 0) {
        const content = line.slice(contentStart, close);
        add({ name, line: index + 1, inline: true, content, start: contentStart, end: close });
        from = close + closing(name).length;
      } else if (marker[1] !== "/" && line.trim() === marker[0]) {
        open = { name, line: index + 1 };
        from = line.length;
      } else {
        problems.push(`README BLOCK UNCLOSED ${file}:${index + 1} ${name}`);
        from = contentStart;
      }
    }
  }
  if (open !== null) {
    problems.push(`README BLOCK UNCLOSED ${file}:${open.line} ${open.name}`);
  }
  return { lines, blocks, problems };
}

function closing(name: string): string {
  return `<!-- /generated:${name} -->`;
}

function code(text: string): string {
  return `\`${text}\``;
}

function kindOrder(blocks: Block[], tree: Tree): string[] {
  const fromBlocks = blocks
    .filter((block) => block.name.startsWith(KIND_MEMBERS))
    .map((block) => block.name.slice(KIND_MEMBERS.length))
    .filter((kind, index, all) => tree.kinds.has(kind) && all.indexOf(kind) === index);
  const rest = [...tree.kinds.keys()].filter((kind) => !fromBlocks.includes(kind)).sort();
  return [...fromBlocks, ...rest];
}

function treeValue(name: string, blocks: Block[], tree: Tree): string {
  switch (name) {
    case "src-count":
      return String(tree.src.length);
    case "kind-count":
      return String(tree.kinds.size);
    case "kind-file-count":
      return String(tree.kindFileCount());
    case "outside-count":
      return String(tree.outside.length);
    case "test-count":
      return String(tree.tests.length);
    case "kind-tally": {
      const tally = kindOrder(blocks, tree).map((kind) => `${code(kind)} ${tree.kinds.get(kind)?.length ?? 0}`);
      return `${tally.join(", ").} Total ${tree.kindFileCount()} kind files.`;
    }
    default:
      return (tree.kinds.get(name.slice(KIND_MEMBERS.length)) ?? []).map(code).join(", ");
  }
}

function render(block: Block, blocks: Block[], sources: Sources): string {
  const { name } = block;
  if (TREE_BLOCKS.includes(name) || name.startsWith(KIND_MEMBERS)) {
    return treeValue(name, blocks, sources.liveTree());
  }
  if (name.startsWith(PASSED)) {
    return code(sources.passed(name.slice(PASSED.length)));
  }
  if (name === PARTS) {
    return sources.parts();
  }
  const smoke = sources.smoke();
  if (name === "smoke-total") {
    return String(smoke.total);
  }
  const [from, to] = smokeRange(name) ?? [0, 0];
  const listed: string[] = [];
  for (let number = from; number <= Math.min(to, smoke.total); number += 1) {
    listed.push(`${number}. ${code(smoke.cases[number - 1] ?? "")}`);
  }
  return listed.join("\n");
}

function kindProblems(file: string, blocks: Block[], tree: Tree): string[] {
  const named = blocks
    .filter((block) => block.name.startsWith(KIND_MEMBERS))
    .map((block) => block.name.slice(KIND_MEMBERS.length));
  const missing = [...tree.kinds.keys()].filter((kind) => !named.includes(kind)).sort();
  const unknown = [...new Set(named)].filter((kind) => !tree.kinds.has(kind)).sort();
  return [
    ...missing.map((kind) => `README KIND MISSING ${file} ${kind}`),
    ...unknown.map((kind) => `README KIND UNKNOWN ${file} ${kind}`),
  ];
}

// The smoke-cases ranges of the file cover 1..SMOKE total consecutively, without gaps or overlaps.
function rangeProblems(file: string, blocks: Block[], total: number): string[] {
  const ranges = blocks
    .filter((block) => block.name.startsWith(SMOKE_CASES))
    .map((block) => smokeRange(block.name) ?? [0, 0])
    .sort((left, right) => left[0] - right[0]);
  const problems: string[] = [];
  let next = 1;
  for (const [from, to] of ranges) {
    if (from > next) {
      problems.push(`README BLOCK RANGE ${file} smoke-cases gap ${next}-${from - 1}`);
    } else if (from < next) {
      problems.push(`README BLOCK RANGE ${file} smoke-cases overlap ${from}-${Math.min(to, next - 1)}`);
    }
    next = Math.max(next, to + 1);
  }
  if (next - 1 > total) {
    problems.push(`README BLOCK RANGE ${file} smoke-cases past-end ${next - 1}/${total}`);
  } else if (next - 1 < total) {
    problems.push(`README BLOCK RANGE ${file} smoke-cases gap ${next}-${total}`);
  }
  return problems;
}

function rewritten(parsed: Parsed, rendered: Map<Block, string>): string {
  const lines = [...parsed.lines];
  const multiline = parsed.blocks.filter((block) => !block.inline).sort((left, right) => right.start - left.start);
  for (const block of parsed.blocks.filter((item) => item.inline).sort((left, right) => right.start - left.start)) {
    const line = lines[block.line - 1];
    lines[block.line - 1] = `${line.slice(0, block.start)}${rendered.get(block)}${line.slice(block.end)}`;
  }
  for (const block of multiline) {
    const content = rendered.get(block) ?? "";
    lines.splice(block.start, block.end - block.start, ...(content === "" ? [] : content.split("\n")));
  }
  return lines.join("\n");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const write = args.includes(WRITE_FLAG);
  const named = args.filter((arg) => arg !== WRITE_FLAG);
  const files = named.length > 0 ? named : DEFAULT_FILES;
  const sources = new Sources();
  const problems: string[] = [];
  const updates: { absolute: string; text: string }[] = [];
  let blockCount = 0;
  for (const file of files) {
    const absolute = path.resolve(REPO_ROOT, file);
    const shown = fromRoot(absolute);
    if (!fs.existsSync(absolute)) {
      problems.push(`README MISSING ${shown}`);
      continue;
    }
    const text = fs.readFileSync(absolute, "utf8");
    const parsed = parse(shown, text);
    problems.push(...parsed.problems);
    if (parsed.blocks.some((block) => block.name.startsWith(KIND_MEMBERS))) {
      problems.push(...kindProblems(shown, parsed.blocks, sources.liveTree()));
    }
    const rendered = new Map<Block, string>();
    if (parsed.blocks.some((block) => block.name === PARTS)) {
      await sources.loadParts();
    }
    // A source failure lifts only its own blocks: the remaining blocks of the file are checked, a stale block does not hide.
    const attempt = (step: () => void): boolean => {
      try {
        step();
        return true;
      } catch (error) {
        if (!(error instanceof SourceFailure)) {
          throw error;
        }
        problems.push(...error.problems.filter((problem) => !problems.includes(problem)));
        return false;
      }
    };
    let complete = true;
    if (parsed.blocks.some((block) => block.name.startsWith(SMOKE_CASES))) {
      complete = attempt(() => problems.push(...rangeProblems(shown, parsed.blocks, sources.smoke().total))) && complete;
    }
    for (const block of parsed.blocks) {
      complete = attempt(() => rendered.set(block, render(block, parsed.blocks, sources))) && complete;
    }
    for (const block of parsed.blocks) {
      if (!write && rendered.has(block) && rendered.get(block) !== block.content) {
        problems.push(`README BLOCK STALE ${shown} ${block.name}`);
      }
    }
    if (!complete) {
      continue;
    }
    blockCount += parsed.blocks.length;
    const next = rewritten(parsed, rendered);
    if (next !== text) {
      updates.push({ absolute, text: next });
    }
  }
  for (const problem of problems) {
    console.log(problem);
  }
  if (problems.length > 0) {
    console.log(`README BLOCKS FAILED ${problems.length} problems`);
    process.exitCode = 1;
    return;
  }
  if (write) {
    for (const update of updates) {
      fs.writeFileSync(update.absolute, update.text);
    }
    console.log(`README BLOCKS WRITTEN ${blockCount} blocks in ${files.length} files`);
    return;
  }
  console.log(`README BLOCKS PASSED ${blockCount} blocks in ${files.length} files`);
}

void main();
