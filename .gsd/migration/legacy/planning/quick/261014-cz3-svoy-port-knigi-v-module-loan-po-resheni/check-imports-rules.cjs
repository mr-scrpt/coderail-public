const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const check = path.resolve(__dirname, "../../../nest-library/dist/test/check-imports.js");

function fault(reason) {
  console.log(`RULES FAULT ${reason}`);
  process.exitCode = 1;
}

function std(spec) {
  return `import * as x from "${spec}";`;
}

function put(root, rel, lines) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [...lines, "export {};", ""].join("\n"));
}

function viol(file, spec, rule) {
  return spec === null
    ? `IMPORT VIOLATION src/${file} (${rule})`
    : `IMPORT VIOLATION src/${file} -> ${spec} (${rule})`;
}

function run(root) {
  const result = spawnSync(process.execPath, [check, root], { encoding: "utf8" });
  const lines = result.stdout.split("\n").filter((line) => line.trim() !== "");
  return { status: result.status, lines };
}

function treeA(root) {
  put(root, "app.ts", [std("@nestjs/core"), std("./modules/a/infrastructure/http/a.controller")]);
  put(root, "main.ts", ['import "./app";']);
  put(root, "bootstrap/config/x.constant-token.ts", [std("../../modules/a/application/a.port-query")]);
  put(root, "modules/a/a.module.ts", [std("../b/application/b.port-query"), std("../b/b.module")]);
  put(root, "modules/a/domain/a.entity.ts", [
    std("zod"),
    std("../../../shared/kernel/k"),
    std("../application/a.port-query"),
    'import "../infrastructure/persistence/a.record";',
    'import express from "express";',
  ]);
  put(root, "modules/a/application/a.port-query.ts", [
    std("../domain/a.entity"),
    std("./a.view"),
    std("../../../shared/kernel/k"),
    std("../../../shared/kernel/idx"),
    std("@nestjs/common"),
    std("node:crypto"),
    std("../infrastructure/http/a.controller"),
    std("../../../shared/infrastructure/s"),
    std("../../../bootstrap/config/x.constant-token"),
    std("@nestjs/core"),
    std("class-validator"),
  ]);
  put(root, "modules/a/application/a.view.ts", [
    "import {",
    "  B,",
    '} from "../../b/domain/b.entity";',
    'import type { BP } from "../../b/application/b.port-query";',
    'import { B_TOKEN } from "../../b/application/b.port-query";',
    'export { A } from "../infrastructure/http/a.controller";',
  ]);
  put(root, "modules/a/application/a.criteria.ts", [std("./missing")]);
  put(root, "modules/a/infrastructure/http/a.controller.ts", [
    std("../../application/a.port-query"),
    std("../../domain/a.entity"),
    std("./a.dto-request"),
    std("../../../../shared/infrastructure/s"),
    std("../../../../shared/kernel/k"),
    std("express"),
    std("../persistence/a.record"),
    std("../../../../bootstrap/config/x.constant-token"),
    std("../../../b/infrastructure/http/b.controller"),
  ]);
  put(root, "modules/a/infrastructure/http/a.dto-request.ts", [std("class-validator")]);
  put(root, "modules/a/infrastructure/persistence/a.record.ts", [std("../http/a.controller")]);
  put(root, "modules/a/stray.ts", []);
  put(root, "misc/loose.ts", []);
  put(root, "modules/b/domain/b.entity.ts", []);
  put(root, "modules/b/application/b.port-query.ts", []);
  put(root, "modules/b/infrastructure/http/b.controller.ts", []);
  put(root, "modules/b/b.module.ts", []);
  put(root, "shared/kernel/k.ts", [std("zod"), std("./k2"), std("../infrastructure/s"), std("@nestjs/common")]);
  put(root, "shared/kernel/k2.ts", []);
  put(root, "shared/kernel/idx/index.ts", []);
  put(root, "shared/infrastructure/s.ts", [
    std("../kernel/k"),
    std("./s2"),
    std("@nestjs/common"),
    std("../../modules/a/application/a.port-query"),
  ]);
  put(root, "shared/infrastructure/s2.ts", []);
}

function treeB(root) {
  put(root, "modules/a/domain/a.entity.ts", [std("zod")]);
  put(root, "modules/a/application/a.port-query.ts", [std("../domain/a.entity"), std("@nestjs/common")]);
  put(root, "modules/a/infrastructure/persistence/a.repository-query.ts", [
    std("../../application/a.port-query"),
    std("../../../../shared/infrastructure/s"),
  ]);
  put(root, "modules/a/a.module.ts", [std("../b/b.module")]);
  put(root, "modules/b/b.module.ts", []);
  put(root, "shared/infrastructure/s.ts", [std("../kernel/k")]);
  put(root, "shared/kernel/k.ts", [std("zod")]);
}

const expectedA = [
  viol("modules/a/domain/a.entity.ts", "../application/a.port-query", "domain"),
  viol("modules/a/domain/a.entity.ts", "../infrastructure/persistence/a.record", "domain"),
  viol("modules/a/domain/a.entity.ts", "express", "package"),
  viol("modules/a/application/a.port-query.ts", "../infrastructure/http/a.controller", "application"),
  viol("modules/a/application/a.port-query.ts", "../../../shared/infrastructure/s", "application"),
  viol("modules/a/application/a.port-query.ts", "../../../bootstrap/config/x.constant-token", "application"),
  viol("modules/a/application/a.port-query.ts", "@nestjs/core", "package"),
  viol("modules/a/application/a.port-query.ts", "class-validator", "package"),
  viol("modules/a/application/a.view.ts", "../../b/domain/b.entity", "cross-module"),
  viol("modules/a/application/a.view.ts", "../../b/application/b.port-query", "cross-module"),
  viol("modules/a/application/a.view.ts", "../infrastructure/http/a.controller", "application"),
  viol("modules/a/application/a.criteria.ts", "./missing", "unresolved"),
  viol("modules/a/infrastructure/http/a.controller.ts", "../persistence/a.record", "adjacent-adapter"),
  viol("modules/a/infrastructure/http/a.controller.ts", "../../../../bootstrap/config/x.constant-token", "infrastructure"),
  viol("modules/a/infrastructure/http/a.controller.ts", "../../../b/infrastructure/http/b.controller", "cross-module"),
  viol("modules/a/infrastructure/persistence/a.record.ts", "../http/a.controller", "adjacent-adapter"),
  viol("modules/a/stray.ts", null, "outside-table"),
  viol("misc/loose.ts", null, "outside-table"),
  viol("shared/kernel/k.ts", "../infrastructure/s", "shared-kernel"),
  viol("shared/kernel/k.ts", "@nestjs/common", "package"),
  viol("shared/infrastructure/s.ts", "../../modules/a/application/a.port-query", "shared-infrastructure"),
];

const RULES = [
  "cross-module",
  "domain",
  "application",
  "infrastructure",
  "adjacent-adapter",
  "shared-kernel",
  "shared-infrastructure",
  "package",
  "outside-table",
  "unresolved",
];

function main() {
  if (!fs.existsSync(check)) {
    fault("build first");
    return;
  }
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "cz3-imports-"));
  try {
    const a = path.join(base, "a");
    const b = path.join(base, "b");
    const c = path.join(base, "c");
    fs.mkdirSync(c);
    treeA(a);
    treeB(b);

    const resultA = run(a);
    const violations = resultA.lines.filter((line) => line.startsWith("IMPORT VIOLATION"));
    const sortedGot = [...violations].sort();
    const sortedWant = [...expectedA].sort();
    if (resultA.status !== 1) {
      fault(`tree A exit code ${resultA.status}, expected 1`);
    }
    if (JSON.stringify(sortedGot) !== JSON.stringify(sortedWant)) {
      const missing = sortedWant.filter((line) => !sortedGot.includes(line));
      const extra = sortedGot.filter((line) => !sortedWant.includes(line));
      fault(`tree A violations differ; missing: ${JSON.stringify(missing)}; extra: ${JSON.stringify(extra)}`);
    }
    if (resultA.lines[resultA.lines.length - 1] !== "IMPORTS FAILED 21 violations in 22 files") {
      fault(`tree A last line: ${resultA.lines[resultA.lines.length - 1]}`);
    }
    for (const rule of RULES) {
      if (!violations.some((line) => line.endsWith(`(${rule})`))) {
        fault(`rule never fired: ${rule}`);
      }
    }

    const resultB = run(b);
    if (resultB.status !== 0 || JSON.stringify(resultB.lines) !== JSON.stringify(["IMPORTS PASSED 7 files"])) {
      fault(`tree B status ${resultB.status}, lines ${JSON.stringify(resultB.lines)}`);
    }

    const resultC = run(c);
    const lastC = resultC.lines[resultC.lines.length - 1] || "";
    if (resultC.status !== 1 || !lastC.startsWith("IMPORTS FAILED no files under")) {
      fault(`tree C status ${resultC.status}, last line ${lastC}`);
    }
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
  if (process.exitCode !== 1) {
    console.log("RULES OK");
  }
}

main();
