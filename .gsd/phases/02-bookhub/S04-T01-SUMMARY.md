---
id: T01
parent: S04
milestone: M002
key_files:
  - bookhub/apps/library/test/check-doc-paths.ts
  - bookhub/apps/library/test/check-doc-path-cases.ts
  - bookhub/apps/library/test/doc-path-cases/link/doc.md
  - bookhub/apps/library/test/doc-path-cases/anchored/doc.md
  - bookhub/apps/library/test/doc-path-cases/ts-suffix/doc.md
  - bookhub/apps/library/package.json
  - docs/architecture.md
  - docs/wire-contract.md
  - bookhub/apps/library/README.md
  - .claude/skills/symmetry/examples.md
key_decisions:
  - Файлы чужого проекта и прежних раскладок в документах bookhub пишутся именем модуля без пути и без .ts; будущие — заполнителем с <tech>; правило D090 не менялось
  - Отсутствующий документ из списка даёт DOC MISSING и итог DOC PATHS FAILED с кодом 1, а не тихий пропуск
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T01: Проверка check:docs:paths (D090) с тремя постоянными примерами-нарушениями вошла в test @bookhub/library; 87 мёртвых путей в шести документах исправлены на пути от корня репозитория (DOC PATHS PASSED 444 paths in 6 docs)

**Проверка check:docs:paths (D090) с тремя постоянными примерами-нарушениями вошла в test @bookhub/library; 87 мёртвых путей в шести документах исправлены на пути от корня репозитория (DOC PATHS PASSED 444 paths in 6 docs)**

## What Happened

Прочитаны образцы check-import-cases.ts, check-boundary-cases.ts, check-workspace.ts и D090. Написан bookhub/apps/library/test/check-doc-paths.ts (только встроенные модули node): корень репозитория — path.resolve(__dirname, "../../../../..") от dist/test (проверено: там bookhub/ и docs/); явный список из шести документов, аргументы командной строки его заменяют; живое дерево — обход bookhub/, docs/, spike/, .claude/ без node_modules, dist, .nx (git не вызывается, .gsd/ не читается). Кандидаты — цель относительной ссылки markdown (от каталога документа; http:, https:, mailto:, # и цели под .gsd/ пропускаются), токен в обратных кавычках с первым сегментом bookhub|docs|spike|.claude (от корня), токен на .ts без такого сегмента (совпадение по хвосту с файлом bookhub/). Перед сверкой снимаются #якорь, :n[-m] и конечный /; токены с < > * { } $ = ? пробелом и начинающиеся с @, /, http пропускаются. Вывод: DOC PATH MISSING <док>:<строка> -> <токен>, DOC MISSING <док>, итог DOC PATHS FAILED <k> missing in <m> docs (код 1) или DOC PATHS PASSED <n> paths in <m> docs.

Примеры-нарушения по форме D086: doc-path-cases/{link,anchored,ts-suffix}/doc.md + expected.txt, в каждом живой путь той же формы и мёртвый; бегун check-doc-path-cases.ts со списком правил в коде запускает собранный check-doc-paths.js с doc.md, ждёт ненулевой код и ровно строки expected.txt, падает на отсутствующем/лишнем каталоге и на чужой строке в expected.txt. В package.json добавлены check:docs:paths, check:docs:paths:cases; test = imports:cases → boundaries:cases → workspace → docs:paths:cases → docs:paths → smoke.

Первый прогон дал 87 мёртвых путей. Механически заменены: shared/kernel/<f>.ts → bookhub/packages/core/src/<f>.ts; shared/infrastructure/http/<f>.ts → bookhub/packages/transport/http/src/<f>.ts; shared/infrastructure/{pagination,persistence/memory}/<f>.ts → bookhub/packages/persistence/memory/src/<f>.ts; то же для bookhub/apps/library/src/shared/... (сверено с find по packages). Остальные 22 правлены по месту: файлы чужого «боевого» проекта (wire-contract §§3,7,9,12: kernel/field-reasons, kernel/error-reasons, read-spec, scoped-read, grpc-replier, queued-replier, offset-page, grpc-to-http.filter) и прежней раскладки (app-error.filter, list-books.constant-tuning) записаны именем модуля без пути и без .ts; в §13 рядом указан нынешний путь (app-result, page, app-error.filter); упоминания нынешнего app-error-filter.ts в §12 даны путём от корня; будущий pg-book.repository.ts в таблице видов architecture.md — заполнитель `<tech>-book.repository.ts`; в README приложения `bookhub/apps/library/src/shared/` → три пакета, `.ts` → `*.ts`, две ссылки ../../../.planning/... → `.gsd/migration/legacy/planning/phases/...` в обратных кавычках (файлы в архиве есть). Правило проверки не менялось. Проза и короткие имена слоёв не переписывались (T02/T03).

## Verification

Сборка, check:docs:paths (DOC PATHS PASSED 444 paths in 6 docs), check:docs:paths:cases (DOC PATH CASES PASSED 3/3), grep цепочки test и nx run @bookhub/library:test — все с кодом 0; в выводе test: IMPORT CASES 12/12, BOUNDARY CASES 5/5, WORKSPACE PASSED, DOC PATH CASES 3/3, DOC PATHS PASSED 444, IMPORTS 114, MACHINERY 9/9, SMOKE 125/125. Дополнительно: nx run @bookhub/library:lint зелёный; отрицательный запуск с несуществующим документом печатает DOC MISSING docs/no-such-doc.md и DOC PATHS FAILED 0 missing in 2 docs, exit=1.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub --filter @bookhub/library build` | 0 | ✅ pass | 82ms |
| 2 | `pnpm -C bookhub --filter @bookhub/library run check:docs:paths` | 0 | ✅ pass | 52ms |
| 3 | `pnpm -C bookhub --filter @bookhub/library run check:docs:paths:cases` | 0 | ✅ pass | 145ms |
| 4 | `grep -q 'check:docs:paths:cases && pnpm run check:docs:paths' bookhub/apps/library/package.json` | 0 | ✅ pass | 2ms |
| 5 | `pnpm -C bookhub exec nx run @bookhub/library:test` | 0 | ✅ pass | 1838ms |
| 6 | `pnpm -C bookhub exec nx run @bookhub/library:lint` | 0 | ✅ pass | 907ms |

## Deviations

План велел исторические имена (например shared/app-error.filter.ts) записать «именем файла без пути», но голое имя на .ts по правилу 3 D090 всё равно мёртвое. Поэтому такие имена — и имена файлов чужого боевого проекта, которые правило 3 тоже ловит, — записаны без пути и без расширения, как TS-спецификатор модуля (`app-error.filter`, `kernel/field-reasons`). Решено исполнителем в автономном режиме, правило проверки не менялось. Для будущего pg-book.repository.ts взят заполнитель `<tech>-book.repository.ts` (форма будущего места по D090). Слово `.ts` в README:428 стало маской `*.ts`. Нынешний app-error-filter.ts в §12 wire-contract записан путём от корня, хотя голое имя прошло бы проверку: так все пути к файлам репозитория пишутся одной формой (D090).

## Known Issues

Проверка не ловит и шаг не правил (это проза и раскладка для T02/T03): docs/architecture.md:55,58 (`src/shared/` в описании и дереве), bookhub/apps/library/README.md:393,407 (заголовки `shared/kernel/`, `shared/infrastructure/`) и текст вокруг перенесённых путей про «общий слой». .claude/skills/symmetry/examples.md:20 ссылается на `.planning/phases/06-.../06-REVIEW.md` в обратных кавычках: по D090 это не путь-кандидат, план эту строку не трогал, файл лежит в `.gsd/migration/legacy/planning/phases/...`. Пробел в D090: правило 3 не отличает файлы чужого TS-проекта от наших; принятое соглашение записано в MEM095/L004, отдельное решение не заводилось.

## Files Created/Modified

- `bookhub/apps/library/test/check-doc-paths.ts`
- `bookhub/apps/library/test/check-doc-path-cases.ts`
- `bookhub/apps/library/test/doc-path-cases/link/doc.md`
- `bookhub/apps/library/test/doc-path-cases/anchored/doc.md`
- `bookhub/apps/library/test/doc-path-cases/ts-suffix/doc.md`
- `bookhub/apps/library/package.json`
- `docs/architecture.md`
- `docs/wire-contract.md`
- `bookhub/apps/library/README.md`
- `.claude/skills/symmetry/examples.md`
<!-- gsd:state-version=246:1 -->
