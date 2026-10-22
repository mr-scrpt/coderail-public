# M002: Монорепозиторий bookhub

**Vision:** Эталон nest-library переезжает в монорепозиторий bookhub: рабочие области pnpm, Nx поверх, приложение apps/library и общие пакеты @bookhub/core, @bookhub/transport-http, @bookhub/persistence-memory по ответственности. Поведение не меняется (smoke 125/125, кроме базы адреса ошибок urn:bookhub:error), границы между пакетами держит правило Nx, слои внутри приложения держит check-imports, у системы одно имя bookhub. Все следующие милстоуны (M003–M006) встают в окончательные места, ни один файл не переезжает дважды.

## Success Criteria

- pnpm install в корне bookhub/ и одна команда Nx собирают все части чисто
- smoke на apps/library — 125/125, набор случаев совпадает с логом до переезда, кроме базы адреса ошибок
- check-imports и check-machinery проходят; намеренное нарушение каждого правила check-imports даёт ошибку
- Nx @nx/enforce-module-boundaries отклоняет core → transport-http и persistence-memory → transport-http
- Ответ с ошибкой несёт type urn:bookhub:error/...; поиск nest-library по репозиторию вне .gsd/ и бэкапов пуст
- docs/architecture.md и README описывают живую раскладку монорепозитория

## Slices

- [x] **S01: Рабочие области pnpm и имя bookhub** `risk:high` `depends:[]`
  > After this: В корне bookhub/ выполняется pnpm install и pnpm -r build; apps/library поднимается и smoke даёт 125/125 с тем же набором случаев, что в логе до переезда; ответ с ошибкой несёт type urn:bookhub:error/... и domain bookhub; поиск nest-library по репозиторию вне .gsd/ и бэкапов пуст.

- [x] **S02: Общий код в пакеты @bookhub** `risk:high` `depends:[S01]`
  > After this: apps/library импортирует @bookhub/core, @bookhub/transport-http, @bookhub/persistence-memory из рабочей области (workspace:*), сборка tsc -b по ссылкам проектов чистая, приложение поднимается с DI Nest через границу пакетов и smoke даёт 125/125; check-machinery проходит на машинерии в пакетах; check-imports проходит, а намеренное нарушение каждого правила (слои, cross-module, api-only-from-module, api, правило по @bookhub/*) даёт ошибку с файлом и правилом.

- [x] **S03: Nx и границы пакетов** `risk:medium` `depends:[S02]`
  > After this: nx run-many -t build lint smoke собирает и проверяет все части; nx graph показывает library → core, transport-http, persistence-memory и transport-http/persistence-memory → core; намеренный импорт @bookhub/transport-http из @bookhub/core и из @bookhub/persistence-memory отклоняется правилом @nx/enforce-module-boundaries; Nx Cloud не подключён.

- [x] **S04: Документы описывают живое дерево** `risk:low` `depends:[S03]`
  > After this: docs/architecture.md описывает раскладку bookhub (apps/, packages/ по ответственности), правило «новая область — модуль внутри library», две проверки импортов и пути @bookhub/*; README монорепозитория и apps/library содержат списки и счёт случаев, сгенерированные из живого дерева и живого лога smoke (D079); финальный приёмочный прогон милстоуна зелёный.

## Boundary Map

| Часть | Метки | Может зависеть от | Внешние зависимости |
|---|---|---|---|
| apps/library (@bookhub/library) | type:app | любые packages, не другие apps | @nestjs/*, class-validator, class-transformer, reflect-metadata, rxjs, zod |
| packages/core (@bookhub/core) | scope:core | ничего из проекта | zod |
| packages/transport/http (@bookhub/transport-http) | scope:transport | @bookhub/core | peer: @nestjs/common, express, class-transformer |
| packages/persistence/memory (@bookhub/persistence-memory) | scope:persistence | @bookhub/core | peer: @nestjs/common |

Внутри apps/library (check-imports): domain, application, api → только @bookhub/core; infrastructure → @bookhub/core + @bookhub/transport-* / @bookhub/persistence-*; cross-module только через modules/<m>/api/.
<!-- gsd:state-version=264:1 -->
