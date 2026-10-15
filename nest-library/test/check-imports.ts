import * as fs from "node:fs";
import * as path from "node:path";

interface Zone {
  kind: string;
  module: string;
  adapter: string;
}

const APPLICATION_FORBIDDEN_PACKAGES = [
  "express",
  "@nestjs/core",
  "@nestjs/platform-express",
  "class-validator",
  "class-transformer",
];

const IMPORT_PATTERNS = [
  /\bfrom\s*["']([^"']+)["']/g,
  /\bimport\s*["']([^"']+)["']/g,
  /\b(?:import|require)\s*\(\s*["']([^"']+)["']/g,
];

function zone(kind: string, module = "", adapter = ""): Zone {
  return { kind, module, adapter };
}

function zoneOf(rel: string): Zone {
  const parts = rel.split("/");
  if (parts.length === 1) {
    return zone("root");
  }
  if (parts[0] === "bootstrap") {
    return zone("bootstrap");
  }
  if (parts[0] === "shared" && parts.length >= 3) {
    if (parts[1] === "kernel") {
      return zone("shared-kernel");
    }
    if (parts[1] === "infrastructure") {
      return zone("shared-infrastructure");
    }
  }
  if (parts[0] === "modules" && parts.length >= 3) {
    const module = parts[1];
    if (parts.length >= 4 && parts[2] === "api") {
      return zone("api", module);
    }
    if (parts.length >= 4 && parts[2] === "domain") {
      return zone("domain", module);
    }
    if (parts.length >= 4 && parts[2] === "application") {
      return zone("application", module);
    }
    if (parts.length >= 4 && parts[2] === "infrastructure") {
      return zone("infrastructure", module, parts.length >= 5 ? parts[3] : "");
    }
    return zone("outside", module);
  }
  return zone("outside");
}

function collectFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...collectFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      found.push(full);
    }
  }
  return found;
}

function specifiersOf(text: string): string[] {
  const hits: { index: number; specifier: string }[] = [];
  for (const pattern of IMPORT_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      hits.push({ index: match.index ?? 0, specifier: match[1] });
    }
  }
  hits.sort((left, right) => left.index - right.index);
  const unique: string[] = [];
  for (const hit of hits) {
    if (!unique.includes(hit.specifier)) {
      unique.push(hit.specifier);
    }
  }
  return unique;
}

function packageName(specifier: string): string {
  const segments = specifier.split("/");
  return specifier.startsWith("@") ? segments.slice(0, 2).join("/") : segments[0];
}

function packageViolates(source: Zone, name: string): boolean {
  if (source.kind === "domain" || source.kind === "shared-kernel") {
    return name !== "zod";
  }
  if (source.kind === "application" || source.kind === "api") {
    return APPLICATION_FORBIDDEN_PACKAGES.includes(name);
  }
  return false;
}

function relativeViolates(source: Zone, target: Zone): string {
  if (source.module !== "" && target.module !== "" && source.module !== target.module) {
    return "cross-module";
  }
  const sameModule = source.module === target.module;
  const kernel = target.kind === "shared-kernel";
  if (source.kind === "api") {
    return kernel ? "" : "api";
  }
  const ownLayer = source.kind === "domain" || source.kind === "application" || source.kind === "infrastructure";
  if (sameModule && ownLayer && target.kind === "api") {
    return "api-only-from-module";
  }
  if (source.kind === "domain") {
    return kernel || (sameModule && target.kind === "domain") ? "" : "domain";
  }
  if (source.kind === "application") {
    const allowed = kernel || (sameModule && (target.kind === "domain" || target.kind === "application"));
    return allowed ? "" : "application";
  }
  if (source.kind === "infrastructure") {
    if (target.kind === "shared-infrastructure" || kernel) {
      return "";
    }
    if (sameModule && (target.kind === "application" || target.kind === "domain")) {
      return "";
    }
    if (sameModule && target.kind === "infrastructure") {
      return target.adapter === source.adapter ? "" : "adjacent-adapter";
    }
    return "infrastructure";
  }
  if (source.kind === "shared-kernel") {
    return kernel ? "" : "shared-kernel";
  }
  return kernel || target.kind === "shared-infrastructure" ? "" : "shared-infrastructure";
}

function main(): void {
  const root = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, "../../src");
  const files = fs.existsSync(root) ? collectFiles(root) : [];
  if (files.length === 0) {
    console.log(`IMPORTS FAILED no files under ${root}`);
    process.exitCode = 1;
    return;
  }
  const relOf = (file: string): string => path.relative(root, file).split(path.sep).join("/");
  files.sort((left, right) => {
    const a = relOf(left);
    const b = relOf(right);
    return a < b ? -1 : a > b ? 1 : 0;
  });
  const known = new Set(files);
  const lines: string[] = [];
  for (const file of files) {
    const rel = relOf(file);
    const source = zoneOf(rel);
    const name = path.basename(file);
    const free = source.kind === "root" || source.kind === "bootstrap" || name.endsWith(".module.ts");
    if (source.kind === "outside" && !free) {
      lines.push(`IMPORT VIOLATION src/${rel} (outside-table)`);
      continue;
    }
    if (free) {
      continue;
    }
    const text = fs.readFileSync(file, "utf8");
    for (const specifier of specifiersOf(text)) {
      if (!specifier.startsWith(".")) {
        if (packageViolates(source, packageName(specifier))) {
          lines.push(`IMPORT VIOLATION src/${rel} -> ${specifier} (package)`);
        }
        continue;
      }
      const base = path.resolve(path.dirname(file), specifier);
      const resolved = [`${base}.ts`, path.join(base, "index.ts")].find((candidate) => known.has(candidate));
      if (resolved === undefined) {
        lines.push(`IMPORT VIOLATION src/${rel} -> ${specifier} (unresolved)`);
        continue;
      }
      const rule = relativeViolates(source, zoneOf(relOf(resolved)));
      if (rule !== "") {
        lines.push(`IMPORT VIOLATION src/${rel} -> ${specifier} (${rule})`);
      }
    }
  }
  for (const line of lines) {
    console.log(line);
  }
  if (lines.length === 0) {
    console.log(`IMPORTS PASSED ${files.length} files`);
    return;
  }
  console.log(`IMPORTS FAILED ${lines.length} violations in ${files.length} files`);
  process.exitCode = 1;
}

main();
