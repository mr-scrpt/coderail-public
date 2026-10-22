import * as fs from "node:fs";
import * as path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "../../../../..");

const DOCS = [
  "docs/architecture.md",
  "docs/wire-contract.md",
  "docs/idempotency.md",
  "bookhub/apps/library/README.md",
  "bookhub/README.md",
  ".claude/skills/symmetry/SKILL.md",
  ".claude/skills/symmetry/examples.md",
];

const TREE_ROOTS = ["bookhub", "docs", "spike", ".claude"];
const SKIPPED_DIRS = ["node_modules", "dist", ".nx"];
const TS_ROOT = "bookhub";
const SKIPPED_CHARS = ["<", ">", "*", "{", "}", "$", "=", "?", " "];
const SKIPPED_STARTS = ["@", "/", "http"];
const EXTERNAL_LINKS = ["http:", "https:", "mailto:", "#"];
const GSD_DIR = ".gsd";

interface Tree {
  paths: Set<string>;
  tsFiles: string[];
}

function walk(dir: string, tree: Tree): void {
  for (const entry of fs.readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true })) {
    if (entry.isDirectory() && SKIPPED_DIRS.includes(entry.name)) {
      continue;
    }
    const relative = `${dir}/${entry.name}`;
    tree.paths.add(relative);
    if (entry.isDirectory()) {
      walk(relative, tree);
    } else if (relative.startsWith(`${TS_ROOT}/`) && relative.endsWith(".ts")) {
      tree.tsFiles.push(relative);
    }
  }
}

function liveTree(): Tree {
  const tree: Tree = { paths: new Set(), tsFiles: [] };
  for (const root of TREE_ROOTS) {
    if (fs.existsSync(path.join(REPO_ROOT, root))) {
      tree.paths.add(root);
      walk(root, tree);
    }
  }
  return tree;
}

function stripped(token: string): string {
  return token
    .replace(/#.*$/, "")
    .replace(/:\d+(-\d+)?$/, "")
    .replace(/\/+$/, "");
}

function skipped(token: string): boolean {
  return (
    token === "" ||
    SKIPPED_CHARS.some((char) => token.includes(char)) ||
    SKIPPED_STARTS.some((start) => token.startsWith(start))
  );
}

function underGsd(relative: string): boolean {
  return relative === GSD_DIR || relative.startsWith(`${GSD_DIR}/`);
}

function fromRoot(absolute: string): string {
  return path.relative(REPO_ROOT, absolute).split(path.sep).join("/");
}

// Returns null if the token is not a path candidate, otherwise whether the path is alive.
function linkAlive(doc: string, target: string, tree: Tree): boolean | null {
  if (EXTERNAL_LINKS.some((start) => target.startsWith(start)) || skipped(target)) {
    return null;
  }
  const clean = stripped(target);
  if (clean === "") {
    return null;
  }
  const relative = fromRoot(path.resolve(REPO_ROOT, path.dirname(doc), clean));
  if (underGsd(relative)) {
    return null;
  }
  return tree.paths.has(relative);
}

function codeAlive(token: string, tree: Tree): boolean | null {
  if (skipped(token)) {
    return null;
  }
  const clean = stripped(token);
  if (clean === "") {
    return null;
  }
  if (TREE_ROOTS.includes(clean.split("/")[0])) {
    return tree.paths.has(fromRoot(path.resolve(REPO_ROOT, clean)));
  }
  if (clean.endsWith(".ts")) {
    return tree.tsFiles.some((file) => file === clean || file.endsWith(`/${clean}`));
  }
  return null;
}

function main(): void {
  const docs = process.argv.length > 2 ? process.argv.slice(2) : DOCS;
  const tree = liveTree();
  let checked = 0;
  let missing = 0;
  let failedDocs = false;
  for (const doc of docs) {
    const file = path.join(REPO_ROOT, doc);
    if (!fs.existsSync(file)) {
      console.log(`DOC MISSING ${doc}`);
      failedDocs = true;
      continue;
    }
    const lines = fs.readFileSync(file, "utf8").split("\n");
    lines.forEach((line, index) => {
      const found: { token: string; alive: boolean | null }[] = [];
      for (const match of line.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        found.push({ token: match[1], alive: linkAlive(doc, match[1], tree) });
      }
      for (const match of line.matchAll(/`([^`]+)`/g)) {
        const token = match[1].trim();
        found.push({ token, alive: codeAlive(token, tree) });
      }
      for (const { token, alive } of found) {
        if (alive === null) {
          continue;
        }
        checked += 1;
        if (!alive) {
          missing += 1;
          console.log(`DOC PATH MISSING ${doc}:${index + 1} -> ${token}`);
        }
      }
    });
  }
  if (missing > 0 || failedDocs) {
    console.log(`DOC PATHS FAILED ${missing} missing in ${docs.length} docs`);
    process.exitCode = 1;
    return;
  }
  console.log(`DOC PATHS PASSED ${checked} paths in ${docs.length} docs`);
}

main();
