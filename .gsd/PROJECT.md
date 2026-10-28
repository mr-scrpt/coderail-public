# coderail

## What This Is

coderail — система контроля соответствия кода, который пишут AI-агенты (в первую очередь Claude Code), контрактам проекта. Контракт описывается спеками: одна спека на вид файла (controller, service, repository, entity, dto). Один и тот же текст спеки попадает агенту в контекст и становится да/нет-вопросами для классификатора Jev (TypeSafe, jev-1.13.0).

В репозитории — spike проверки правил через Jev и эталонный проект `nest-library/` (NestJS, HTTP API) на согласованной архитектуре. Следующая работа развивает эталон: он должен стать проектом, который можно показать на собеседовании (замысел — `docs/milestone-2-brief.md`).

## Core Value

Независимость слоёв в эталоне `nest-library/` проверяема: одна и та же прикладная часть работает поверх разных технологий без переписывания (память и Postgres, RabbitMQ и Kafka), и один и тот же smoke-тест проходит на каждом сочетании. Если объём придётся резать, это должно остаться.

## Project Shape

- **Complexity:** complex
- **Why:** существующий проект с записанной архитектурой (D-01…D-22, D081, D082), подключение Postgres, брокера и Redis, сага и идемпотентность.
- **Web stack:** not a web UI — только HTTP API на NestJS; приёмка — сборка tsc и smoke-тесты, без браузерной проверки.

## Current State

M001 «Migration» (S01–S08) завершён: spike проверки правил через jev-1.13.0 (спеки controller/service/repository/entity/dto, корпус 231 файл, офлайн-вердикты) и эталонный проект `nest-library/` на согласованной архитектуре и контракте провода (`docs/architecture.md`, `docs/wire-contract.md`, D-01…D-22). Сборка tsc чистая, smoke 125/125.

Дальше — замысел `docs/milestone-2-brief.md`, разрезанный человеком на пять милстоунов (M002–M006, `.gsd/phases/02-m002/02-CONTEXT.md`, раздел «Решения для следующих милстоунов»). Порядок задаёт то, что на чём строится; ни один файл не переезжает дважды.

Отложено в следующий милстоун «наблюдаемость и поставка»: OpenTelemetry, Prometheus, CI.

Открыто (решается на ресерче и обсуждениях милстоунов): разделы 3–9 `docs/idempotency.md` черновые, в том числе срок хранения ключей операций (§9).

## Architecture / Key Patterns

- Сквозные правила — `CLAUDE.md` (симметрия решений, строго по GSD) и `.claude/skills/symmetry/SKILL.md`.
- Архитектура — `docs/architecture.md`; контракт провода — `docs/wire-contract.md` (модель ошибок `google.rpc.Status`, AIP); идемпотентность — `docs/idempotency.md` (D081, D082).
- Стек эталона: TypeScript, Node ≥ 22, NestJS; сборка tsc, smoke-тесты.
- Выбор технологий и подходов — по референсам (GitLab, eshop, Nomulus, боевой проект) и уже принятым стандартам; довод «у нас этого нет» не считается.

## Capability Contract

See `.gsd/REQUIREMENTS.md` for the explicit capability contract, requirement status, and coverage mapping.

## Milestone Sequence

- [x] M001: Migration — spike Jev и эталон nest-library на согласованной архитектуре.
- [x] M002: Монорепозиторий bookhub — переезд nest-library в рабочие области pnpm с Nx, вынос общего кода в пакеты @bookhub/*, поведение не меняется.
- [x] M003: Postgres и ключ операции — второй адаптер хранилища, Docker Compose и Testcontainers, ключ операции и claim на HTTP.
- [ ] M007: Чистка эталона — запуск приложения, сборка и конфигурация по ответственности, магические значения, маршруты без экранирования, раскладка DTO и persistence, один подход к импортам; поведение не меняется. Идёт перед M004.
- [ ] M004: События, цепочка целиком — contracts, outbox и inbox, RabbitMQ, сервис уведомлений apps/notifications.
- [ ] M005: Второй брокер — Kafka рядом с RabbitMQ, цепочка на четырёх сочетаниях хранилища и брокера.
- [ ] M006: Redis и бронирования — кэш каталога, ограничение частоты, очередь бронирований с сагой и тайм-аутом.
