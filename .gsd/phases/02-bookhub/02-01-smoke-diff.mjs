#!/usr/bin/env node
// Одноразовый сверщик шага 02-01: доказывает, что после переезда nest-library/ →
// bookhub/apps/library/ smoke прогоняет тот же набор случаев, что и до переезда.
// Живёт в материалах шага, в код приложения не попадает.
//
// Режимы:
//   capture <appDir> <outLog>   — в appDir по очереди, как `&&` в скрипте smoke:
//                                 node dist/test/check-imports.js,
//                                 node dist/test/check-machinery.js,
//                                 PORT=0 node dist/test/smoke.js (везде NO_COLOR=1).
//                                 stdout и stderr ступени пишутся в один файл в порядке
//                                 записи; перед выводом — `=== STEP <имя> exit=<код>`.
//                                 Код 1, если упала любая ступень (следующие не идут).
//   compare <appDir> <beforeLog> — capture в 02-01-smoke-after.log рядом с beforeLog
//                                 и построчное сравнение (по порядку и по числу строк).
//
// Правила сравнения (других нет):
//   A. Строки итогов и случаев — начинаются с `IMPORTS `, `MACHINERY `, `SMOKE `
//      и заголовки `=== STEP`. Сравниваются точно. В строке эталона применяются только
//      разрешённые переименования шага: `urn:nest-library:error` → `urn:bookhub:error`,
//      затем `nest-library` → `bookhub` (домен ошибок).
//   B. Все прочие строки (журнал Nest, стек) — в обоих логах снимается только:
//      B1. цвета ANSI (`ESC[...m`);
//      B2. pid и время в начале строки журнала: `[Nest] <pid>  - <дата, время>  LEVEL`
//          → `[Nest] <pid>  - <ts>  LEVEL` (уровень и отступ перед ним сохраняются);
//      B3. хвост длительности `+<n>ms` в конце строки журнала Nest;
//      B4. абсолютный префикс пути до dist/ приложения в стеке:
//          `/…/nest-library/dist/` и `/…/bookhub/apps/library/dist/` → `<app>/dist/`.
//      Номера строк и столбцов в стеке, текст сообщений и порядок не снимаются.
//
// Дополнительно в свежем логе обязаны быть строки
// `IMPORTS PASSED 137 files`, `MACHINERY PASSED 25/25`, `SMOKE PASSED 125/125`.
//
// Итог compare: `SMOKE-DIFF SAME <n> lines` и код 0; иначе на каждую разницу
// `SMOKE-DIFF DIFF <номер строки>: before=<…> after=<…>`, в конце
// `SMOKE-DIFF FAILED <k> differences` и код 1.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const STEPS = [
  { name: "check-imports", script: "dist/test/check-imports.js", env: {} },
  { name: "check-machinery", script: "dist/test/check-machinery.js", env: {} },
  { name: "smoke", script: "dist/test/smoke.js", env: { PORT: "0" } },
];

const REQUIRED_LINES = [
  "IMPORTS PASSED 137 files",
  "MACHINERY PASSED 25/25",
  "SMOKE PASSED 125/125",
];

const CASE_PREFIXES = ["IMPORTS ", "MACHINERY ", "SMOKE ", "=== STEP"];

function usage(message) {
  if (message) console.error(`SMOKE-DIFF ERROR ${message}`);
  console.error(
    "usage: node 02-01-smoke-diff.mjs capture <appDir> <outLog>\n" +
      "       node 02-01-smoke-diff.mjs compare <appDir> <beforeLog>",
  );
  process.exit(2);
}

function capture(appDir, outLog) {
  const cwd = path.resolve(appDir);
  if (!fs.existsSync(cwd) || !fs.statSync(cwd).isDirectory()) {
    console.error(`SMOKE-DIFF ERROR appDir not found: ${cwd}`);
    return false;
  }
  fs.mkdirSync(path.dirname(path.resolve(outLog)), { recursive: true });
  const tmp = `${path.resolve(outLog)}.step.tmp`;
  const parts = [];
  let ok = true;
  for (const step of STEPS) {
    const fd = fs.openSync(tmp, "w");
    let result;
    try {
      result = spawnSync(process.execPath, [step.script], {
        cwd,
        env: { ...process.env, NO_COLOR: "1", ...step.env },
        stdio: ["ignore", fd, fd],
        timeout: 300_000,
      });
    } finally {
      fs.closeSync(fd);
    }
    const output = fs.readFileSync(tmp, "utf8");
    fs.rmSync(tmp, { force: true });
    let exit = result.status;
    if (result.error) {
      console.error(`SMOKE-DIFF ERROR step ${step.name}: ${result.error.message}`);
      exit = "error";
    } else if (exit === null) {
      exit = `signal-${result.signal}`;
    }
    const header = `=== STEP ${step.name} exit=${exit}`;
    console.log(`CAPTURE ${header}`);
    parts.push(header, output.endsWith("\n") || output === "" ? output : `${output}\n`);
    if (exit !== 0) {
      const tail = output.trimEnd().split("\n").slice(-10).join("\n");
      console.error(`SMOKE-DIFF ERROR step ${step.name} failed; last lines:\n${tail}`);
      ok = false;
      break;
    }
  }
  fs.writeFileSync(outLog, parts.map((p, i) => (i % 2 === 0 ? `${p}\n` : p)).join(""));
  console.log(`CAPTURE ${ok ? "OK" : "FAILED"} ${outLog}`);
  return ok;
}

function isCaseLine(line) {
  return CASE_PREFIXES.some((prefix) => line.startsWith(prefix));
}

function renameBefore(line) {
  return line
    .replaceAll("urn:nest-library:error", "urn:bookhub:error")
    .replaceAll("nest-library", "bookhub");
}

function normalizeOther(line) {
  return line
    .replace(/\x1b\[[0-9;]*m/g, "") // B1
    .replace(
      /^\[Nest\] \d+  - .+?(\s+(?:LOG|ERROR|WARN|DEBUG|VERBOSE|FATAL) )/,
      "[Nest] <pid>  - <ts>$1",
    ) // B2
    .replace(/^(\[Nest\] .*) \+\d+ms$/, "$1") // B3
    .replace(/\/(?:[^\s()]*\/)?(?:nest-library|bookhub\/apps\/library)\/dist\//g, "<app>/dist/"); // B4
}

function normalize(line, side) {
  if (isCaseLine(line)) return side === "before" ? renameBefore(line) : line;
  return normalizeOther(line);
}

function splitLines(text) {
  const lines = text.split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines;
}

function compare(appDir, beforeLog) {
  if (!fs.existsSync(beforeLog)) {
    console.error(`SMOKE-DIFF ERROR before log not found: ${beforeLog}`);
    return false;
  }
  const afterLog = path.join(path.dirname(beforeLog), "02-01-smoke-after.log");
  const captured = capture(appDir, afterLog);

  const before = splitLines(fs.readFileSync(beforeLog, "utf8"));
  const after = splitLines(fs.readFileSync(afterLog, "utf8"));
  const total = Math.max(before.length, after.length);
  let differences = 0;
  for (let i = 0; i < total; i++) {
    const b = i < before.length ? normalize(before[i], "before") : undefined;
    const a = i < after.length ? normalize(after[i], "after") : undefined;
    if (a !== b) {
      differences++;
      const show = (s) => (s === undefined ? "<missing>" : JSON.stringify(s));
      console.log(`SMOKE-DIFF DIFF ${i + 1}: before=${show(b)} after=${show(a)}`);
    }
  }
  for (const required of REQUIRED_LINES) {
    if (!after.includes(required)) {
      differences++;
      console.log(`SMOKE-DIFF DIFF required line missing in after log: ${JSON.stringify(required)}`);
    }
  }
  if (!captured && differences === 0) {
    differences++;
    console.log("SMOKE-DIFF DIFF capture failed");
  }
  if (differences > 0) {
    console.log(`SMOKE-DIFF FAILED ${differences} differences`);
    return false;
  }
  console.log(`SMOKE-DIFF SAME ${total} lines`);
  return true;
}

const [mode, appDir, logPath, ...rest] = process.argv.slice(2);
if (!appDir || !logPath || rest.length > 0) usage("wrong arguments");
if (mode === "capture") process.exit(capture(appDir, logPath) ? 0 : 1);
if (mode === "compare") process.exit(compare(appDir, logPath) ? 0 : 1);
usage(`unknown mode: ${mode}`);
