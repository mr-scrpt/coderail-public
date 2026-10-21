# coderail

## Состояние

M001 «Migration» (S01–S08) завершён: spike проверки правил через jev-1.13.0 (спеки controller/service/repository/entity/dto, корпус 231 файл, офлайн-вердикты) и эталонный проект `nest-library/` на согласованной архитектуре и контракте провода (docs/architecture.md, docs/wire-contract.md, D-01…D-22). Сборка tsc чистая, smoke 125/125.

Дальше — замысел `docs/milestone-2-brief.md`, разрезанный человеком на пять милстоунов (M002–M006, `.gsd/phases/02-m002/02-CONTEXT.md`, раздел «Решения для следующих милстоунов»). Порядок задаёт то, что на чём строится; ни один файл не переезжает дважды.

Сквозные правила — в CLAUDE.md; замысел — в docs/.

## Milestone Sequence

- [x] M001: Migration — spike Jev и эталон nest-library на согласованной архитектуре.
- [ ] M002: Монорепозиторий bookhub — переезд nest-library в рабочие области pnpm с Nx, вынос общего кода в пакеты @bookhub/*, поведение не меняется.
- [ ] M003: Postgres и ключ операции — второй адаптер хранилища, Docker Compose и Testcontainers, ключ операции и claim на HTTP.
- [ ] M004: События, цепочка целиком — contracts, outbox и inbox, RabbitMQ, сервис уведомлений apps/notifications.
- [ ] M005: Второй брокер — Kafka рядом с RabbitMQ, цепочка на четырёх сочетаниях хранилища и брокера.
- [ ] M006: Redis и бронирования — кэш каталога, ограничение частоты, очередь бронирований с сагой и тайм-аутом.
