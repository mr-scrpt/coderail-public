# Brief for the next milestone

What we build after the migration and why. Input for `/gsd new-milestone --deep`: this file is given as a link in the first reply of the project discussion and repeated in the milestone discussion.

## Status

**The brief was agreed with the human on 2026-10-21** (the discussion before the new milestone). It is not a plan and not the milestone decisions: the members and boundaries are confirmed or changed in the discussion of the project, requirements and milestone, and technologies are chosen during research. Splitting the work into two milestones if it does not fit into one is also a decision for the discussion.

## Goal

The golden `bookhub/apps/library/` becomes a project that can be shown at an interview. It shows two things: **layer independence**, where the same application part runs on top of different technologies without being rewritten, and **modern technologies** found in production applications: a relational database, a message broker, a cache, asynchronous use cases.

## Members

1. **Postgres: a second storage adapter next to the in-memory one.** The in-memory adapter is not replaced and stays the first adapter. The adapter is chosen by a setting; the same smoke test passes on both. This closes the open question in `docs/architecture.md` §8 about a second adapter, "so that the swap is verifiable". Ready places: constraint and condition declarations in `*.record.ts`, the `Transaction` contract in the core, the Postgres adapter plan in §8 (`pgRun` with a single `catch`, indexes named from the declarations, `UPDATE … WHERE` from the conditions, block retry on `40001`/`40P01`, connection from `AsyncLocalStorage`). Caveat of the in-memory adapter: it lives in one process, and several application instances do not work with it. The outbox, inbox and operation key table in memory are built the same way as in Postgres.
2. **Broker: Kafka or RabbitMQ**, chosen during research from references and accepted standards. Outbox on the sender and inbox on the receiver, per `docs/idempotency.md` §4 and §6.
3. **Operation key and the `claim` role**, per `docs/idempotency.md` §3, §7, §8. Sections 3–9 there are drafts: research and the discussion confirm them. The open question is the retention period of keys (§9).
4. **Redis**: a cache of the book catalog, rate limiting, a scheduler lock. A cache is a write that is idempotent by nature and needs no operation key (`docs/idempotency.md` §4).
5. **Notifications module**: a consumer of loan and reservation events with an inbox.
6. **Product asynchronous use case: the book reservation queue.** A reader joins the queue for a book that is on loan; the event "loan returned" hands the book to the first in the queue; a reservation expires after 48 hours if the book is not picked up. The use case involves a saga, a timeout, races and per-book event ordering.
7. **Harness in this milestone: Docker Compose and Testcontainers.** Without Compose there is nowhere to bring up Postgres, the broker and Redis; without Testcontainers there is no way to check the Postgres adapter, the outbox and the inbox against a real database and broker.

## Deferred

To the next milestone, "observability and delivery": OpenTelemetry, Prometheus, CI. They do not change system behavior and slot into a ready place: the operation key goes in logs and span attributes next to `traceparent`, but not in metric labels (`docs/idempotency.md` §8).

## Rules

- Cross-cutting rules are in `docs/architecture.md`, `docs/wire-contract.md`, `docs/idempotency.md`; the symmetry of decisions is in `CLAUDE.md` and `.claude/skills/symmetry/SKILL.md`.
- Technologies and approaches are chosen from references (GitLab, eshop, Nomulus, the production project) and already accepted standards (the `google.rpc.Status` error model, AIP). The argument "we do not have this" does not count: if something needed is missing, it gets added.
