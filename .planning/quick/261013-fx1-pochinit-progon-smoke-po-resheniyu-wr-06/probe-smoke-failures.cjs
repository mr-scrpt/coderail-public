const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const source = path.join("nest-library", "dist", "test", "smoke.js");
const copy = path.join("nest-library", "dist", "test", "smoke-probe.js");

function lastLine(stdout) {
  const lines = stdout.split("\n").filter((line) => line.trim() !== "");
  return lines[lines.length - 1] ?? "";
}

function run(needle, replacement) {
  const original = fs.readFileSync(source, "utf8");
  let text = original;
  if (needle !== undefined) {
    if (!original.includes(needle)) {
      return { fault: "needle not found" };
    }
    text = original.replace(needle, replacement);
  }
  fs.writeFileSync(copy, text);
  try {
    const result = spawnSync(process.execPath, [copy], {
      env: { ...process.env, PORT: "0" },
      encoding: "utf8",
      timeout: 60000,
    });
    return { result, last: lastLine(result.stdout ?? ""), lines: (result.stdout ?? "").split("\n") };
  } finally {
    fs.rmSync(copy, { force: true });
  }
}

const variants = [
  {
    name: "clean",
    check(r) {
      const faults = [];
      if (r.result.status !== 0) faults.push(`status=${r.result.status}`);
      if (r.last !== "SMOKE PASSED 36/36") faults.push(`last=${r.last}`);
      const rows = r.lines.map((line) => /^SMOKE (\d+) (.+) OK$/.exec(line)).filter((m) => m !== null);
      const numbers = rows.map((m) => Number(m[1]));
      if (numbers.length !== 36 || !numbers.every((n, i) => n === i + 1)) {
        faults.push(`numbers=${numbers.join(",")}`);
      }
      const names = new Map(rows.map((m) => [Number(m[1]), m[2]]));
      if (names.get(24) !== "GET /books?pageSize=51 400") faults.push(`case 24=${names.get(24)}`);
      if (names.get(25) !== "GET /books?pageSize=0 400") faults.push(`case 25=${names.get(25)}`);
      if (names.get(36) !== "GET /books/:id storage failure 500") faults.push(`case 36=${names.get(36)}`);
      return faults;
    },
  },
  {
    name: "guard",
    needle: "const TOTAL_CASES = 36;",
    replacement: "const TOTAL_CASES = 37;",
    check(r) {
      const faults = [];
      if (r.result.status !== 1) faults.push(`status=${r.result.status}`);
      if (!r.last.startsWith("SMOKE FAILED 36/37")) faults.push(`last=${r.last}`);
      return faults;
    },
  },
  {
    name: "failing",
    needle: 'const TITLE_NOT_FOUND = "Resource not found";',
    replacement: 'const TITLE_NOT_FOUND = "Resource absent";',
    check(r) {
      const faults = [];
      if (r.result.status !== 1) faults.push(`status=${r.result.status}`);
      if (r.last !== "SMOKE FAILED 33/36") faults.push(`last=${r.last}`);
      for (const prefix of [
        "SMOKE 7 GET /nope 404 FAILED",
        "SMOKE 9 GET /books/:id missing 404 FAILED",
        "SMOKE 31 POST /loans missing book 404 FAILED",
      ]) {
        if (!r.lines.some((line) => line.startsWith(prefix))) faults.push(`no line ${prefix}`);
      }
      return faults;
    },
  },
  {
    name: "thrown",
    needle: "await fetch(",
    replacement: "await fetchMissing(",
    check(r) {
      const faults = [];
      if (r.result.error !== undefined) faults.push(`did not exit by itself: ${r.result.error.message}`);
      if (r.result.status !== 1) faults.push(`status=${r.result.status}`);
      if (!r.last.startsWith("SMOKE FAILED 0/36")) faults.push(`last=${r.last}`);
      return faults;
    },
  },
];

let failed = false;
for (const variant of variants) {
  const outcome = run(variant.needle, variant.replacement);
  const faults = outcome.fault !== undefined ? [outcome.fault] : variant.check(outcome);
  if (variant.name !== "clean" && outcome.lines && outcome.lines.some((line) => line.startsWith("SMOKE PASSED"))) {
    faults.push("SMOKE PASSED printed");
  }
  if (faults.length === 0) {
    console.log(`PROBE OK ${variant.name}`);
  } else {
    failed = true;
    console.log(`PROBE FAILED ${variant.name} ${faults.join("; ")}`);
  }
}
process.exitCode = failed ? 1 : 0;
