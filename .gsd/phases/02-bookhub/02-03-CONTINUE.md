# Work Checkpoint — M002/S03/T02

**Kind:** handoff
**Saved:** 2026-10-22T12:29:37.115Z

## Confirmed Context

Блокер package-library снят по прямому слову человека: на рекомендацию варианта A пользователь ответил «Делай». В bookhub/apps/library/package.json добавлено поле exports { ".": { types: ./dist/src/app.module.d.ts, default: ./dist/src/app.module.js } } — та же форма, что у трёх пакетов. Целью взят app.module, а не main, потому что main при импорте запускает сервер. Это отступление от шага 5 плана (там была остановка с вопросом), сделанное по слову человека. После того как Nx пересчитал граф, правило отклоняет все три импорта @bookhub/library из пакетов сообщением «Circular dependency», как ожидалось по D089. Строки записаны в boundary-cases/package-library/expected.txt. Остальная работа T02 сделана в прошлой попытке: пять каталогов, бегун с process.chdir в корень bookhub (тоже отступление, описано в прошлой сдаче), скрипты в package.json, exclude в tsconfig.json; негативная проба с переименованным каталогом дала FAILED missing и код 1.

## Unresolved

Код больше не трогать: работа сделана, осталась только сдача. Не добавлять paths в tsconfig.base.json и зависимости в package.json пакетов. Память MEM092 и запись L002 в знаниях говорят, что у @bookhub/library нет exports. Это уже неверно: их стоит поправить, указав, что поле добавлено именно для правила границ. Особенность Nx: граф проектов берётся из кэша, поэтому после правки package.json правило видит изменение только после любого вызова nx.

## Evidence

gsd_exec c3ecd66f-645b-49a1-b23b-a790b01ffd39: pnpm --dir bookhub --filter @bookhub/library run check:boundaries:cases → exit 0, BOUNDARY CASES PASSED 5/5. gsd_exec b3b9915b-e18c-4568-a44a-4acdaaeb32dd: pnpm --dir bookhub exec nx run-many -t build lint test → exit 0, 10 задач, @bookhub/library:test выполнен не из кэша.

## Next Action

Повторить проверки задачи через gsd_exec (check:boundaries:cases, run-many build lint test, негативная проба с переименованным каталогом) и сдать T02 через gsd_task_complete без блокера. В Deviations записать два отступления: поле exports у library (по слову человека «Делай», вариант A) и process.chdir в бегуне.
<!-- gsd:state-version=221:1 -->
