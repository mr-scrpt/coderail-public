---
phase: "05"
slug: "perestroyka-etalona-pod-soglasovannuyu-arhitekturu"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-12"
---

# Phase 05 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register origin: authored at plan time — all three plans (`05-01`, `05-02`, `05-03`) carry a parseable `<threat_model>` block, so this run verified the declared mitigations and did not scan for new threats. ASVS level 1, block threshold `high`.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| client → `POST /books` | untrusted request body crosses the process boundary into the request mapper | book title and author, non-sensitive |
| client → `POST /loans` | untrusted request body crosses the process boundary into the request mapper | book id and member id, non-sensitive |
| client → `GET /books` | filter, search, sort key, direction, offset and page size arrive as query strings | untrusted strings |
| client → `GET /books/:id` | identifier arrives as a path parameter | untrusted string |
| process environment → application | environment values arrive from outside and are parsed at startup | `PORT` only |
| adapter → application | a storage record becomes a projection; the projection leaves, the record never does | book fields, non-sensitive |
| scenario → loan rule | "may this book be issued" is decided on entities obtained through write ports | loan state |
| npm registry → build | package code enters the project at install time | third-party code |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-05-01 | Information Disclosure | `bootstrap/config/env.schema-config.ts`, `main.ts` | medium | mitigate | Schema carries no `.default()` and no `.optional()`, so a missing `PORT` fails the start. Verified empirically against the project's own `zod@4.6.6`: the thrown `ZodError` carries only `path: ["PORT"]`, the expected type and `received: "NaN"` — never the raw value, and never any other environment key. `console.error(error)` in `main.ts:20` therefore cannot print an environment value | closed |
| T-05-02 | Denial of Service | `main.ts`, `bootstrap/config/server.constant-tuning.ts` | low | accept | Listens only on `127.0.0.1` from a constant; no rate limiting. Risk accepted — see R-05-01 | closed |
| T-05-03 | Tampering | `book.mapper-request.ts` | medium | mitigate | `toCreateBookCommand` builds the command from two named fields one at a time (`{ title: dto.title, author: dto.author }`); the body is never spread, so extra client fields reach neither the scenario nor the storage | closed |
| T-05-04 | Denial of Service | `POST /books`, request body | low | accept | Field length unbounded; body size capped by the express parser default. Risk accepted — see R-05-02 | closed |
| T-05-05 | Denial of Service | `GET /books` page size: `book.mapper-request.ts`, `list-books.constant-tuning.ts` | high | mitigate | `toListBooksCriteria` rejects a size outside `1..LIST_BOOKS.maxPageSize` with `bad-request` before the storage is touched — it is not silently clamped. Smoke case `GET /books?size=9999 400` passes | closed |
| T-05-06 | Tampering | `GET /books` sort key: `book-sort-key.constant-sort-keys.ts`, `memory-book-sort.constant-sort-columns.ts` | high | mitigate | The key is accepted only from the closed `BOOK_SORT_KEYS` set; the field mapping is `as const satisfies Record<BookSortKey, keyof MemoryBookRecord>`, so it is total by type and no request string can reach the storage. Unknown key → 400; smoke case `GET /books?sort=unknown 400` passes | closed |
| T-05-07 | Denial of Service | `GET /books` filter and search: `book.mapper-request.ts` | medium | mitigate | Text length capped by `LIST_BOOKS.maxTextLength`, longer → 400. Search is `record.title.toLowerCase().includes(needle)` — no regular expression is built from client text, so catastrophic backtracking cannot arise. Smoke case `GET /books?search=long 400` passes | closed |
| T-05-08 | Information Disclosure | `book.view.ts`, `memory-book.mapper-persistence.ts`, `book.dto-response.ts` | medium | mitigate | A projection with listed fields leaves; it is built from the record only inside the adapter. `MemoryBookRecord` occurs in four files, all inside `book/infrastructure/persistence/`; `MemoryLoanRecord` in three, all inside `loan/infrastructure/persistence/` | closed |
| T-05-09 | Tampering | `GET /books` offset | low | accept | Non-numeric or negative offset → 400; a very large offset yields an empty page and costs nothing for in-memory storage. Risk accepted — see R-05-03 | closed |
| T-05-10 | Elevation of Privilege | `create-loan.mutation.ts`, `loan.port-mutation.ts` | high | mitigate | "A loaned book cannot be loaned again" is checked by the `ensureBookFree` step on an entity obtained through the write port's deliberately named finder `findActiveByBookId`. The rule cannot be bypassed through the reading side: the loan module has no query port, and the book query port has no write method. Smoke cases `POST /loans 409` and `POST /loans 404` pass | closed |
| T-05-11 | Tampering | `loan.mapper-request.ts` | medium | mitigate | `toCreateLoanCommand` builds the command from two named fields (`{ bookId, memberId }`); the body is never spread, so the client can supply neither the loan id nor the issue time — both are minted in the scenario | closed |
| T-05-12 | Repudiation | `created-loan.outcome.ts`, `memory-loan.record.ts` | low | accept | The scenario stamps the issue time; no audit log exists. Risk accepted — see R-05-04 | closed |
| T-05-13 | Information Disclosure | `loan.dto-response.ts` | low | accept | Only the fields the client sent leave, plus the loan id and issue time; the project holds no personal data. Risk accepted — see R-05-05 | closed |
| T-05-SC/01 | Tampering | `npm install zod` (plan 05-01) | high | mitigate | Package-legitimacy gate passed with a blocking human checkpoint before install; the version is pinned exactly — `"zod": "4.6.6"` in `package.json`, no range operator. Every other dependency is likewise pinned exactly, and `npm ci` installs strictly from the lock file | closed |
| T-05-SC/02 | Tampering | no package installs in plan 05-02 | low | accept | `package.json` untouched by this plan. Risk accepted — see R-05-06 | closed |
| T-05-SC/03 | Tampering | no package installs in plan 05-03 | low | accept | `package.json` untouched by this plan. Risk accepted — see R-05-06 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-05-01 | T-05-02 | No rate limiting. The server binds `127.0.0.1` from a constant and is not published; a teaching reference with in-memory storage | human, phase 05 plan | 2026-10-12 |
| R-05-02 | T-05-04 | Field length unbounded on write. Body size is capped by the express parser default; storage lives only as long as the process | human, phase 05 plan | 2026-10-12 |
| R-05-03 | T-05-09 | A very large offset yields an empty page at no cost for in-memory storage; invalid offsets already return 400 | human, phase 05 plan | 2026-10-12 |
| R-05-04 | T-05-12 | No change log or audit trail. Authorization and auditing are out of phase scope by `05-CONTEXT.md`; the issue time is set by the scenario, not the client | human, phase 05 plan | 2026-10-12 |
| R-05-05 | T-05-13 | The loan response carries no personal data — only what the client sent plus the loan id and issue time | human, phase 05 plan | 2026-10-12 |
| R-05-06 | T-05-SC/02, T-05-SC/03 | Plans 05-02 and 05-03 install nothing; dependencies were pinned exactly in plan 05-01 and `npm ci` installs strictly from the lock file | human, phase 05 plan | 2026-10-12 |

*Accepted risks do not resurface in future audit runs.*

---

## Notes carried out of this run

Not threats against this register, recorded so the next run does not rediscover them as new:

- **`CR-01` (code review, deferred).** `POST /books` and `POST /loans` do not validate the request body: `*.dto-request.ts` are interfaces, so nothing survives compilation to check against. This is NOT a gap in T-05-03 or T-05-11 — those cover extra client fields reaching the scenario, and the named-field mappers do stop that. What is missing is type and presence checking, which lets `undefined` through. Ownership was decided 2026-10-12: form at the edge, meaning in the scenario — `docs/wire-contract.md` §5. The code work is deferred to the follow-up phase (ROADMAP backlog 999.1).
- **`WR-02` (code review, deferred).** `STATUS_BY_KIND` in `shared/app-error.filter.ts` is an untyped object literal, so a new error kind would pass silently and produce `response.status(undefined)`. Decided 2026-10-12: the table is closed by type over the error-code set — `docs/wire-contract.md` §2. Deferred to the same phase.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-12 | 16 | 16 | 0 | /gsd-secure-phase 5 (orchestrator, ASVS L1 short-circuit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-12
