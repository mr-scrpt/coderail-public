---
id: T05
parent: S02
milestone: M002
key_files:
  - bookhub/pnpm-lock.yaml
  - bookhub/packages/core/package.json
  - bookhub/packages/transport/http/package.json
  - bookhub/packages/persistence/memory/package.json
  - bookhub/apps/library/package.json
key_decisions:
  - Чистую установку проверять удалением только игнорируемых git node_modules/dist в рабочем дереве, а не копией в /tmp (правило не запускать команды вне рабочего каталога)
  - Lockfile pnpm 12 — многодокументный YAML: счёт снимков вести по разделу snapshots последнего (проектного) документа, а не по первому найденному
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T05: Приёмка S02 пройдена с нуля: после удаления node_modules/dist — frozen-lockfile установка (+114, lockfile не тронут), tsc -b по 4 проектам, MACHINERY 16/16 + 9/9, IMPORTS 114 / SMOKE 125/125, IMPORT CASES 12/12, один снимок @nestjs/common, границы пакетов чистые, сверка с эталоном SMOKE-DIFF SAME

**Приёмка S02 пройдена с нуля: после удаления node_modules/dist — frozen-lockfile установка (+114, lockfile не тронут), tsc -b по 4 проектам, MACHINERY 16/16 + 9/9, IMPORTS 114 / SMOKE 125/125, IMPORT CASES 12/12, один снимок @nestjs/common, границы пакетов чистые, сверка с эталоном SMOKE-DIFF SAME**

## What Happened

Задача только проверяющая; отслеживаемые git файлы проекта не менялись (git status --porcelain bookhub пуст до и после).

Первый проход шагов 1–8 шёл поверх уже установленных node_modules и собранных dist: установка свелась к no-op («Lockfile is up to date», 9 мс), сборка была инкрементальной. Чтобы честно закрыть хвост S01 «чистая установка по lockfile», я удалил только сгенерированные и игнорируемые git каталоги (bookhub/node_modules, node_modules и dist всех четырёх проектов; перед удалением проверил через git check-ignore, что всё это игнорируется и отслеживаемых файлов внутри нет) и повторил шаги 1–5 и 8 с нуля. В таблице доказательств записан второй, чистый проход.

1. pnpm install --frozen-lockfile: «Packages: +114, reused 114, downloaded 0», lockfile не изменён.
2. pnpm -r build: tsc -b в core, persistence/memory, transport/http и apps/library — все Done, код 0.
3. pnpm -r run check:machinery: MACHINERY PASSED 16/16 (@bookhub/persistence-memory) и MACHINERY PASSED 9/9 (@bookhub/library).
4. smoke: IMPORTS PASSED 114 files, MACHINERY PASSED 9/9, SMOKE PASSED 125/125. В stderr стоит трасса AppErrorFilter «smoke storage failure marker» — это намеренный маркер из случая отказа хранилища, не сбой. Трасса заодно показывает, что фильтр ошибок и pipeline из packages/core/dist работают через границу пакетов.
5. check:imports:cases: 12 случаев OK, IMPORT CASES PASSED 12/12; src/shared отсутствует.
6. Один экземпляр Nest. Lockfile pnpm 12 состоит из двух YAML-документов: первый (строки 1–157) — окружение самого pnpm, второй — проект. Мой первый скрипт ошибочно взял раздел snapshots: первого документа и захватил раздел packages: второго, где строка 302 — запись разрешения, а не снимок. Переписанный скрипт считает по документам: во всём файле одна строка с ключом '@nestjs/common@11.2.7(', в snapshots основного документа — один ключ @nestjs/common, NEST-SINGLE OK. Физически тоже одна копия: node_modules/@nestjs/common в apps/library, transport/http и persistence/memory указывают через readlink -f на одну папку в .pnpm.
7. Границы: у @bookhub/core в dependencies только zod; transport-http и persistence-memory из пакетов проекта зависят только от @bookhub/core и друг о друге не знают; в 26 файлах src трёх пакетов 13 спецификаторов, и все ровно "@bookhub/core", глубоких импортов нет. BOUNDARIES OK.
8. Одноразовый node-скрипт через gsd_exec, в репозиторий не положен, запуск с NO_COLOR=1. a) строк SMOKE в эталоне и в свежем выводе по 126 (125 случаев + итог), все совпадают по порядку; переименования nest-library→bookhub ни одной строки SMOKE не коснулись, все 5 упоминаний в эталоне стоят вне них. b) названия MACHINERY: 16 из пакета памяти + 9 из приложения = те же 25, что в эталоне, без повторов и пропусков. c) IMPORTS в эталоне — одна строка «IMPORTS PASSED 137 files», в свежем — одна строка «IMPORTS PASSED 114 files», разница 23. Итог: SMOKE-DIFF SAME, оба раза (до очистки и после).

## Verification

Шаги 1–8 плана выполнены, все коды выхода 0. Шаги 1–5 и 8 повторены после удаления node_modules/dist (чистая установка и полная сборка). Итоговые строки: MACHINERY PASSED 16/16 и 9/9; IMPORTS PASSED 114 files; SMOKE PASSED 125/125; IMPORT CASES PASSED 12/12; NEST-SINGLE OK; BOUNDARIES OK; SMOKE-DIFF SAME. Отслеживаемые файлы bookhub не изменены (git status --porcelain bookhub пуст).

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `rm -rf bookhub/node_modules bookhub/apps/library/node_modules bookhub/apps/library/dist bookhub/packages/core/node_modules bookhub/packages/core/dist bookhub/packages/transport/http/node_modules bookhub/packages/transport/http/dist bookhub/packages/persistence/memory/node_modules bookhub/packages/persistence/memory/dist` | 0 | pass | 44ms |
| 2 | `pnpm --dir bookhub install --frozen-lockfile` | 0 | pass | 57ms |
| 3 | `pnpm --dir bookhub -r build` | 0 | pass | 1786ms |
| 4 | `pnpm --dir bookhub -r run check:machinery` | 0 | pass | 380ms |
| 5 | `pnpm --dir bookhub/apps/library run smoke` | 0 | pass | 368ms |
| 6 | `pnpm --dir bookhub/apps/library run check:imports:cases` | 0 | pass | 197ms |
| 7 | `test ! -e bookhub/apps/library/src/shared` | 0 | pass | 2ms |
| 8 | `git status --porcelain bookhub` | 0 | pass | 3ms |
| 9 | `const fs = require('fs');
const lines = fs.readFileSync('bookhub/pnpm-lock.yaml', 'utf8').split('\n');
const whole = lines.filter(l => l.startsWith("  '@nestjs/common@11.2.7(")).length;
console.log("whole file: lines starting with key '@nestjs/common@11.2.7(':", whole);
const docs = [];
lines.forEach((l, i) => { if (l === '---') docs.push(i); });
let bad = whole !== 1;
docs.forEach((start, n) => {
  const end = docs[n + 1] ?? lines.length;
  const doc = lines.slice(start, end);
  const s = doc.indexOf('snapshots:');
  if (s < 0) return;
  const sect = doc.slice(s + 1).filter(l => /^  '?@nestjs\/common@/.test(l));
  console.log(`doc ${n + 1} (line ${start + 1}): @nestjs/common snapshot keys = ${sect.length}`);
  sect.forEach(k => console.log('  ', k.trim()));
  if (n === docs.length - 1 && sect.length !== 1) bad = true;
});
if (bad) process.exit(1);
console.log('NEST-SINGLE OK');` | 0 | pass | 15ms |
| 10 | `const fs = require('fs'), path = require('path');
const errs = [];
const pj = p => JSON.parse(fs.readFileSync(`bookhub/${p}/package.json`, 'utf8'));
const core = pj('packages/core');
const coreDeps = Object.keys(core.dependencies || {});
console.log('@bookhub/core dependencies:', coreDeps.join(','));
if (coreDeps.join() !== 'zod') errs.push('core deps not only zod');
for (const p of ['packages/transport/http', 'packages/persistence/memory']) {
  const j = pj(p);
  const all = { ...j.dependencies, ...j.devDependencies, ...j.peerDependencies, ...j.optionalDependencies };
  const own = Object.keys(all).filter(n => n.startsWith('@bookhub/'));
  console.log(j.name, 'project deps:', own.join(','), '| dependencies:', Object.keys(j.dependencies || {}).join(','));
  if (own.join() !== '@bookhub/core') errs.push(`${j.name} project deps ${own}`);
}
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const srcDirs = ['packages/core/src', 'packages/transport/http/src', 'packages/persistence/memory/src'].map(d => 'bookhub/' + d);
const hits = {};
let files = 0;
for (const d of srcDirs) for (const f of walk(d).filter(f => f.endsWith('.ts'))) {
  files++;
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/["'](@bookhub\/[^"']*)["']/g)) {
    hits[m[1]] = (hits[m[1]] || 0) + 1;
    if (m[1] !== '@bookhub/core') errs.push(`${f}: ${m[1]}`);
  }
}
console.log('src files scanned:', files, 'specifiers:', JSON.stringify(hits));
if (errs.length) { errs.forEach(e => console.log('BOUNDARY', e)); process.exit(1); }
console.log('BOUNDARIES OK');` | 0 | pass | 15ms |
| 11 | `const fs = require('fs'), { spawnSync } = require('child_process');
const env = { ...process.env, NO_COLOR: '1' };
const run = (cwd, args, extra = {}) => {
  const r = spawnSync('node', args, { cwd, env: { ...env, ...extra }, encoding: 'utf8', timeout: 120000 });
  if (r.status !== 0) { console.log(`RUN FAILED ${cwd} ${args.join(' ')} exit=${r.status}`); process.exit(1); }
  return r.stdout.split('\n');
};
const app = 'bookhub/apps/library', mem = 'bookhub/packages/persistence/memory';
const fresh = {
  imports: run(app, ['dist/test/check-imports.js']),
  appMach: run(app, ['dist/test/check-machinery.js']),
  smoke: run(app, ['dist/test/smoke.js'], { PORT: '0' }),
  memMach: run(mem, ['dist/test/check-machinery.js']),
};
const all = Object.values(fresh).flat();
const ref = fs.readFileSync('.gsd/phases/02-bookhub/02-01-smoke-before.log', 'utf8').split('\n');
const diffs = [];
// a) SMOKE lines
const rename = l => l.replaceAll('urn:nest-library:error', 'urn:bookhub:error').replaceAll('nest-library', 'bookhub');
const refSmoke = ref.filter(l => l.startsWith('SMOKE ')).map(rename);
const freshSmoke = all.filter(l => l.startsWith('SMOKE '));
const renamed = ref.filter(l => l.startsWith('SMOKE ') && l.includes('nest-library')).length;
if (refSmoke.length !== freshSmoke.length) diffs.push(`SMOKE count ref=${refSmoke.length} fresh=${freshSmoke.length}`);
for (let i = 0; i < Math.max(refSmoke.length, freshSmoke.length); i++)
  if (refSmoke[i] !== freshSmoke[i]) diffs.push(`SMOKE #${i + 1}\n  ref:   ${refSmoke[i]}\n  fresh: ${freshSmoke[i]}`);
console.log(`a) SMOKE lines ref=${refSmoke.length} fresh=${freshSmoke.length} (renamed in ref: ${renamed})`);
// b) MACHINERY names
const names = ls => ls.map(l => l.match(/^MACHINERY \d+ (.+) OK$/)).filter(Boolean).map(m => m[1]);
const refN = names(ref), memN = names(fresh.memMach), appN = names(fresh.appMach);
const freshN = [...memN, ...appN];
const dup = a => a.filter((x, i) => a.indexOf(x) !== i);
if (dup(refN).length) diffs.push(`MACHINERY dup in ref: ${dup(refN)}`);
if (dup(freshN).length) diffs.push(`MACHINERY dup in fresh: ${dup(freshN)}`);
refN.filter(n => !freshN.includes(n)).forEach(n => diffs.push(`MACHINERY missing in fresh: ${n}`));
freshN.filter(n => !refN.includes(n)).forEach(n => diffs.push(`MACHINERY extra in fresh: ${n}`));
console.log(`b) MACHINERY names ref=${refN.length} fresh=${freshN.length} (memory ${memN.length} + library ${appN.length})`);
// c) IMPORTS lines
const imp = ls => ls.filter(l => l.startsWith('IMPORTS'));
const refI = imp(ref), freshI = imp(all);
if (JSON.stringify(refI) !== JSON.stringify(['IMPORTS PASSED 137 files'])) diffs.push(`IMPORTS ref: ${JSON.stringify(refI)}`);
if (JSON.stringify(freshI) !== JSON.stringify(['IMPORTS PASSED 114 files'])) diffs.push(`IMPORTS fresh: ${JSON.stringify(freshI)}`);
console.log(`c) IMPORTS ref=${JSON.stringify(refI)} fresh=${JSON.stringify(freshI)} delta=${137 - 114}`);
if (diffs.length) { console.log('SMOKE-DIFF DIFFERENT'); diffs.forEach(d => console.log(d)); process.exit(1); }
console.log('SMOKE-DIFF SAME');` | 0 | pass | 655ms |

## Deviations

По плану шаг 1 — это просто pnpm install --frozen-lockfile. Поверх готовых node_modules он оказался no-op и не доказывал чистую установку, которую требует хвост S01. Поэтому я дополнительно удалил сгенерированные и игнорируемые git каталоги (node_modules и dist; через git check-ignore проверил, что отслеживаемых файлов там нет) и повторил шаги 1–5 и 8 с нуля. Файлы проекта при этом не менялись. Шаг 6 я выполнил строже буквы плана: счёт идёт и по всему файлу, и по разделу snapshots основного YAML-документа, плюс проверено, что ссылки ведут на одну физическую копию.

## Known Issues

Не дефект, а замечание: @nestjs/common и прочие рантайм-библиотеки Nest объявлены в transport-http и persistence-memory как devDependencies, а не peerDependencies. Один экземпляр сейчас держится на том, что у приложения та же точная версия 11.2.7 и pnpm сводит всё к одному снимку. При расхождении версий в будущем возможна вторая копия и молчаливый отказ DI. В этой задаче не чинилось (она только проверяет) — вопрос на будущий шаг.

## Files Created/Modified

- `bookhub/pnpm-lock.yaml`
- `bookhub/packages/core/package.json`
- `bookhub/packages/transport/http/package.json`
- `bookhub/packages/persistence/memory/package.json`
- `bookhub/apps/library/package.json`
<!-- gsd:state-version=210:1 -->
