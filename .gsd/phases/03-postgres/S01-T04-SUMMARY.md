---
id: T04
parent: S01
milestone: M003
key_files:
  - docs/architecture.md
key_decisions:
  - Ссылки на §7 добавлены не только в §1, как требует план, но и в последний пункт §6 о register: там описана та же передача значений в пакеты, и правило должно говорить одним голосом
  - Пункт про модуль (env модуль не читает) выведен из общих правил §7 (одно место чтения, значение через токен). Это не новое решение
duration:
verification_result: passed
completed_at:
blocker_discovered: false
---

# T04: Раздел 7 «Конфигурация» в docs/architecture.md переписан. Четыре общих правила сохранены. Добавлены четыре уровня с путями живого дерева: проект (@project/identity), приложение (APP, свой .env, одна схема, одно место чтения), пакеты фундамента (XModule.register(options), D092), модуль (*.constant-tuning.ts). Описан путь значения до пакетов и приведены образцы: eshop, GitLab, Nomulus, client-go. В §1 и §6 вместо второго голоса стоят ссылки на §7. Код не менялся.

**Раздел 7 «Конфигурация» в docs/architecture.md переписан. Четыре общих правила сохранены. Добавлены четыре уровня с путями живого дерева: проект (@project/identity), приложение (APP, свой .env, одна схема, одно место чтения), пакеты фундамента (XModule.register(options), D092), модуль (*.constant-tuning.ts). Описан путь значения до пакетов и приведены образцы: eshop, GitLab, Nomulus, client-go. В §1 и §6 вместо второго голоса стоят ссылки на §7. Код не менялся.**

## What Happened

Шаг 0. Эталон HEAD (коммит T03) проверен на копии: git archive HEAD bookhub docs .claude в ~/.cache/coderail-t04/before, затем install --offline --frozen-lockfile и nx run-many -t build lint test --skip-nx-cache. Результат: 13 задач из 13, EXIT 0. Первая попытка в /tmp упала с ERR_PNPM_NO_OFFLINE_TARBALL. Это известная ловушка из T01: /tmp — tmpfs, и pnpm смотрит там в другое хранилище. Повтор в ~/.cache прошёл зелёным.

Шаг 1. §7 переписан. Вступление: настройка лежит на уровне, которому принадлежит, значение идёт только сверху вниз через AppModule. «Общие правила» — четыре прежних пункта по смыслу. В них уточнено «в прикладном коде и в пакетах» и добавлены примеры узкого среза: ServerConfig { port }, { errorDomain }.

«Уровни»:
- Проект: project-identity.ts, PROJECT = { name, errorTypeBase }. Брать могут только приложения: метка scope:identity в eslint.config.mjs, пример нарушения boundary-cases/package-identity/. Внутри приложения паспорт берут сборка и infrastructure (check-imports, project-package). Общий .env и общий пакет настроек — отвергнутый вариант, причина записана.
- Приложение: APP в app-identity.constant-tuning.ts, SERVER в server.constant-tuning.ts. Свой .env: в git лежит .env.example, сам .env игнорируется. Запуск — node --env-file-if-exists=.env, переменная из команды главнее файла. Схема — env.schema-config.ts, единственное место чтения — app-config.module-config.ts, значение уходит под токен SERVER_CONFIG. Имена переменных выбирает приложение: PORT, позже PERSISTENCE и DATABASE_URL. Будущее приложение apps/notifications (M004) повторяет эту форму.
- Пакеты фундамента: env и значений проекта не держат. Токен и тип опций лежат в файле класса: MEMORY_PERSISTENCE_OPTIONS в memory-store.ts, HTTP_TRANSPORT_OPTIONS в app-error-filter.ts. Подключение — MemoryPersistenceModule.register({ errorDomain }) и HttpTransportModule.register({ errorDomain, errorTypeBase }). Дальше так же PostgresPersistenceModule.register({ url }), который получает url, а не имя DATABASE_URL (S04). Без DI значение передаёт тот, кто создаёт: MemoryStore → MemoryTable, readPage → checkPageRequest.
- Модуль: LOAN_PERIOD в loan.constant-tuning.ts. Общие числа машинерии — в ядре: PAGINATION, FILTER.

Дальше в разделе — схема пути значения и «Образцы». Образцы сверены с локальными копиями в ../references, кроме client-go (о нём ниже):
- eshop: src/Ordering.API/appsettings.json; Extensions.cs:17 GetConnectionString("orderingdb"); AppHost.cs:17-20.
- GitLab: lib/gitlab.rb:28-30 Gitlab.config.
- Nomulus: RegistryConfig.java:1881 CONFIG_SETTINGS и @Provides @Config("projectId") в строках 115-119.
- client-go: rest/config.go:56 и kubernetes/clientset.go:500 NewForConfig.

Внешние пути не начинаются с bookhub, docs, spike или .claude и не оканчиваются на .ts, поэтому check-doc-paths их не проверяет.

Шаг 2. В §1 абзац о паспортах повторял §7: «Своё у приложения — паспорт APP (путь) и свой .env». Теперь там короткая фраза и ссылка на §7. В абзац «Числа, одинаковые для всего приложения» в конце добавлена ссылка на §7. В последний пункт §6 о register тоже добавлена ссылка на §7. Так правило говорит одним голосом.

Шаг 3. На рабочем дереве check:docs:paths, check:readme и run-many зелёные. Дерево будущего коммита собрано так: временный GIT_INDEX_FILE, read-tree HEAD, add docs/architecture.md, write-tree, git archive bookhub docs .claude в ~/.cache/coderail-t04/after. На нём install --offline --frozen-lockfile и run-many прошли: 13/13, EXIT 0. Отдельно nx run @project/library:test --output-style=static: IMPORT CASES 12/12, BOUNDARY CASES 6/6, WORKSPACE 5 projects 6 edges, DOC PATH CASES 3/3, DOC PATHS 538 paths in 7 docs, README CASES 4/4, README BLOCKS 67, SMOKE PASSED 125/125. Временные каталоги удалены. Вне .gsd в рабочем дереве изменён только docs/architecture.md.

## Verification

Verify-команда плана выполнена по частям, каждая часть — отдельный вызов gsd_exec с кодом 0: build @project/library; check:docs:paths (DOC PATHS PASSED 538 paths in 7 docs); check:readme (README BLOCKS PASSED 67 blocks in 2 files); шесть grep по docs/architecture.md; nx run-many -t build lint test --skip-nx-cache (13 задач). Составными командами через Bash (в таблицу не внесены) проверены эталон HEAD и дерево будущего коммита (HEAD + docs/architecture.md). Оба зелёные, на дереве коммита SMOKE PASSED 125/125.

## Verification Evidence

| # | Command | Exit Code | Verdict | Duration |
|---|---------|-----------|---------|----------|
| 1 | `pnpm -C bookhub --filter @project/library build` | 0 | pass | 98ms |
| 2 | `pnpm -C bookhub --filter @project/library run check:docs:paths` | 0 | pass | 54ms |
| 3 | `pnpm -C bookhub --filter @project/library run check:readme` | 0 | pass | 1847ms |
| 4 | `grep -q '@project/identity' docs/architecture.md` | 0 | pass | 2ms |
| 5 | `grep -q 'MemoryPersistenceModule.register' docs/architecture.md` | 0 | pass | 2ms |
| 6 | `grep -q 'HttpTransportModule.register' docs/architecture.md` | 0 | pass | 1ms |
| 7 | `grep -q 'env-file-if-exists' docs/architecture.md` | 0 | pass | 2ms |
| 8 | `grep -q 'app-identity.constant-tuning.ts' docs/architecture.md` | 0 | pass | 1ms |
| 9 | `grep -q 'rest/config.go' docs/architecture.md` | 0 | pass | 2ms |
| 10 | `pnpm -C bookhub exec nx run-many -t build lint test --skip-nx-cache` | 0 | pass | 4319ms |

## Deviations

Кроме §1, ссылка на §7 добавлена одной фразой в последний пункт §6 («Правило передачи значений в пакеты — §7»). План требовал сверить только §1, но тот же предмет описан и в §6. Смысл §6 не изменён. Шаг 0 выполнен в ~/.cache, а не в /tmp: tmpfs и хранилище pnpm, как в T01.

## Known Issues

В локальной копии client-go (../references/client-go) нет каталога rest/, поэтому строка rest/config.go:56 взята из плана и с копией не сверена. Сверена только kubernetes/clientset.go:500 NewForConfig(c *rest.Config).

## Files Created/Modified

- `docs/architecture.md`
<!-- gsd:state-version=646:1 -->
