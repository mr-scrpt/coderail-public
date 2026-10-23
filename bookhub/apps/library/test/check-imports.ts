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

const PROJECT_SCOPE = "@project/";
const PROJECT_CORE = "@project/core";
const PROJECT_IDENTITY = "@project/identity";
const PROJECT_ADAPTER_PREFIXES = ["@project/transport-", "@project/persistence-"];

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
  if (source.kind === "domain") {
    return name !== "zod";
  }
  if (source.kind === "application" || source.kind === "api") {
    return APPLICATION_FORBIDDEN_PACKAGES.includes(name);
  }
  return false;
}

function projectViolates(source: Zone, name: string): boolean {
  if (name === PROJECT_CORE) {
    return false;
  }
  if (source.kind === "infrastructure") {
    return name !== PROJECT_IDENTITY && !PROJECT_ADAPTER_PREFIXES.some((prefix) => name.startsWith(prefix));
  }
  return true;
}

function packageRule(source: Zone, specifier: string, free: boolean): string {
  const name = packageName(specifier);
  if (name.startsWith(PROJECT_SCOPE)) {
    if (specifier !== name) {
      return "project-entry";
    }
    return !free && projectViolates(source, name) ? "project-package" : "";
  }
  return !free && packageViolates(source, name) ? "package" : "";
}

function relativeViolates(source: Zone, target: Zone): string {
  if (source.module !== "" && target.module !== "" && source.module !== target.module) {
    return "cross-module";
  }
  const sameModule = source.module === target.module;
  if (source.kind === "api") {
    return "api";
  }
  const ownLayer = source.kind === "domain" || source.kind === "application" || source.kind === "infrastructure";
  if (sameModule && ownLayer && target.kind === "api") {
    return "api-only-from-module";
  }
  if (source.kind === "domain") {
    return sameModule && target.kind === "domain" ? "" : "domain";
  }
  if (source.kind === "application") {
    const allowed = sameModule && (target.kind === "domain" || target.kind === "application");
    return allowed ? "" : "application";
  }
  if (sameModule && (target.kind === "application" || target.kind === "domain")) {
    return "";
  }
  if (sameModule && target.kind === "infrastructure") {
    return target.adapter === source.adapter ? "" : "adjacent-adapter";
  }
  return "infrastructure";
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
    const text = fs.readFileSync(file, "utf8");
    for (const specifier of specifiersOf(text)) {
      if (!specifier.startsWith(".")) {
        const rule = packageRule(source, specifier, free);
        if (rule !== "") {
          lines.push(`IMPORT VIOLATION src/${rel} -> ${specifier} (${rule})`);
        }
        continue;
      }
      if (free) {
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
