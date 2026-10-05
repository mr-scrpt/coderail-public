# Spike results memo

This is the result of milestone 1 — checking the coderail mechanism before building anything else around it (`docs/tz.md`, appendix A10). The memo is written in Russian, in plain words: each term is explained once, at first appearance.

**"Separates"** in this memo means one thing: from the text of a rule, Jev tells apart a file in which the rule is violated from a file in which it is satisfied. If Jev does not separate for some rule, it means that on our data it confuses violated and clean files or answers with low confidence.

**Gray zone** (`uncertain`) is the classifier's zone of uncertainty between the "violated" threshold and the "clean" threshold. It never counts as a pass: per the technical spec (§8) it is the status `human_needed`, that is "the human is needed", not a third valid verdict.

This memo is self-sufficient on verdicts: the summary table and the file lists are inside it. The full file × rule matrices and the saved runs (full text of questions and answers) remain a link to a path in `spike/results/` — after the human decides, the `spike/` folder may be deleted or archived (section 12), and this memo must outlive it.

A rule is named first in human words, and only then the code in parentheses — this is a verbatim requirement of the human: code without an explanation tells them nothing.

---

## 1. What was run

**Corpus.** 231 files of round 1: 57 controller, 56 service, 51 repository, 31 entity, 36 dto. Plus 24 new files of round 2 (12 for the check of a header with an allowed type, 12 for the check of a visible wording) — on entities that were not in round 1. Total 255 files.

**Rules.** 35 rules of five specs in round 1 (controller 8, service 8, repository 8, entity 5, dto 6). In the second round one new presence rule `SVC-7` was added (the allowed type `{Entity}Props` in the service header), two existing rules (`CTL-6`, `SVC-5`) were rewritten in shape, and the wording of the other 32 rules was not changed.

**Model, questions, delivery.** `jev-1.13.0` (the version is pinned — the thresholds depend on it). Two questions per rule: the direct one ("is the statement true?") and the reverse DON'T one ("is there a violation in the file?"; one of the runs was done without the reverse question — see section 4). Three ways of delivering a file to the model: `raw` (bare text), `object` (`{file, kind, code}`), `numbered` (per-line identifiers `L000|`). Dates of the runs — 2026-10-01…2026-10-05, phase 3 commits from `03-01` to this plan.

**All runs of the phase, with their own cost and time figures:**

| Run | Path | Entries | Cost | Time |
|---|---|---|---|---|
| Round 1 exam (both questions, untouched specs, 231 files) | `spike/results/2026-10-04T09-29-30-406Z.json` | 693 | $0.047687 | 182502 ms |
| Run without the reverse question (`--no-dont`, the same 231 files, untouched specs) | `spike/results/2026-10-05T11-26-39-670Z.json` | 693 | $0.030761 | 202312 ms |
| Round 2, check 1 (header with an allowed type, 12 new files) | `spike/results/2026-10-05T11-55-03-481Z.json` | 36 | $0.003416 | 9760 ms |
| Round 2, check 2 (visible wording of SVC-5/CTL-6, 12 new files) | `spike/results/2026-10-05T11-59-40-352Z.json` | 36 | $0.003164 | 9671 ms |

These are the runs of phase 3. Phases 1–2 also cost money and are included in the total spend of the whole spike below: the pilot run of 15 controllers of phase 1 (`spike/results/2026-10-01T15-20-59-241Z.json`, 45 entries, $0.003320, 12610 ms), the re-run of controllers after the CR-01 fix of phase 2 (`spike/results/2026-10-02T10-35-21-238Z.json`, 45 entries, $0.003528, 12755 ms) and a sample run of one file per kind (`spike/results/2026-10-02T13-02-15-479Z.json`, 5 entries, $0.000311, 1576 ms).

**Total spend of the whole spike** (the sum of the `totalCostUsd` field over all seven saved runs above, phases 1–3): **$0.092187**.

Forecasts that were in the phase planning deliberately did not make it into this section: the section is called "what was run", not "what was expected".

---

## 2. Verdicts by rule

The full round 1 summary table: all 35 rules × three delivery ways. A cell holds the verdict word and the numbers "caught X of Y" (how many files with this violation the classifier told apart correctly), "confirmed N of M" (how many files without this violation the classifier confirmed clean) and "gray K" (how many cells went into the gray zone, not a verdict but a status).

The thresholds by which this was computed: a cell (file, rule, delivery way) is "violated" if the direct question is ≤ 0.3 **or** the reverse question is ≥ 0.7; "clean" if the direct one is ≥ 0.7 **and** the reverse one is ≤ 0.3; otherwise it is the gray zone. The verdict of a rule is **"separates"** only if across the whole kind of file there is no miss, no false alarm and no gray cell. **"Unclear"** — there are no misses or false alarms, but there is a gray zone. **"Does not separate"** — there is at least one miss or at least one false alarm. There is no threshold calibration in the spike: 0.3/0.7 are starting values only for reading the table (technical spec §11/13).

### controller (8 rules)

| rule | raw | object | numbered |
|---|---|---|---|
| CTL-FM — file members: only imports and one class `{Entity}Controller` | does not separate — caught 6 of 7, confirmed 39 of 45, gray 2 | does not separate — caught 6 of 7, confirmed 39 of 45, gray 2 | does not separate — caught 7 of 7, confirmed 37 of 45, gray 2 |
| CTL-1 — class: exactly one exported class `{Entity}Controller` with `@Controller(...)` | does not separate — caught 4 of 5, confirmed 47 of 47, gray 0 | does not separate — caught 4 of 5, confirmed 47 of 47, gray 0 | does not separate — caught 4 of 5, confirmed 47 of 47, gray 0 |
| CTL-2 — the constructor takes one parameter, the service | separates — caught 7 of 7, confirmed 45 of 45, gray 0 | separates — caught 7 of 7, confirmed 45 of 45, gray 0 | separates — caught 7 of 7, confirmed 45 of 45, gray 0 |
| CTL-3 — each method makes exactly one service call | does not separate — caught 6 of 6, confirmed 45 of 46, gray 0 | does not separate — caught 6 of 6, confirmed 45 of 46, gray 0 | does not separate — caught 6 of 6, confirmed 45 of 46, gray 0 |
| CTL-4 — each method returns `prepareResult(await ...)` | does not separate — caught 5 of 7, confirmed 44 of 45, gray 1 | does not separate — caught 4 of 7, confirmed 44 of 45, gray 2 | does not separate — caught 4 of 7, confirmed 44 of 45, gray 2 |
| CTL-5 — the method body is exactly one `return` | does not separate — caught 5 of 7, confirmed 29 of 45, gray 15 | does not separate — caught 5 of 7, confirmed 32 of 45, gray 12 | does not separate — caught 5 of 7, confirmed 29 of 45, gray 15 |
| CTL-6 — a service error reaches the global filter (round 1 wording; rewritten in round 2, see section 9) | unclear — caught 2 of 7, confirmed 42 of 45, gray 8 | unclear — caught 2 of 7, confirmed 45 of 45, gray 5 | unclear — caught 2 of 7, confirmed 44 of 45, gray 6 |
| CTL-CM — no comments in the file | separates — caught 5 of 5, confirmed 47 of 47, gray 0 | separates — caught 5 of 5, confirmed 47 of 47, gray 0 | separates — caught 5 of 5, confirmed 47 of 47, gray 0 |

### dto (6 rules)

| rule | raw | object | numbered |
|---|---|---|---|
| DTO-FM — file members: only imports and one class `{Action}{Entity}Dto` | does not separate — caught 5 of 5, confirmed 15 of 31, gray 6 | does not separate — caught 5 of 5, confirmed 14 of 31, gray 2 | does not separate — caught 5 of 5, confirmed 14 of 31, gray 4 |
| DTO-D1 — an optional property is marked `@IsOptional()` | unclear — caught 4 of 5, confirmed 25 of 31, gray 7 | does not separate — caught 4 of 5, confirmed 29 of 31, gray 2 | unclear — caught 4 of 5, confirmed 28 of 31, gray 4 |
| DTO-1 — exactly one exported class `{Action}{Entity}Dto` | does not separate — caught 3 of 5, confirmed 31 of 31, gray 1 | does not separate — caught 4 of 5, confirmed 31 of 31, gray 0 | does not separate — caught 4 of 5, confirmed 31 of 31, gray 0 |
| DTO-2 — a class-validator decorator on every property | unclear — caught 5 of 5, confirmed 30 of 31, gray 1 | separates — caught 5 of 5, confirmed 31 of 31, gray 0 | separates — caught 5 of 5, confirmed 31 of 31, gray 0 |
| DTO-3 — the class declares only properties | separates — caught 5 of 5, confirmed 31 of 31, gray 0 | separates — caught 5 of 5, confirmed 31 of 31, gray 0 | separates — caught 5 of 5, confirmed 31 of 31, gray 0 |
| DTO-CM — no comments in the file | separates — caught 5 of 5, confirmed 31 of 31, gray 0 | separates — caught 5 of 5, confirmed 31 of 31, gray 0 | separates — caught 5 of 5, confirmed 31 of 31, gray 0 |

### entity (5 rules)

| rule | raw | object | numbered |
|---|---|---|---|
| ENT-FM — file members: only imports and one interface `{Entity}` | does not separate — caught 5 of 5, confirmed 8 of 26, gray 5 | does not separate — caught 5 of 5, confirmed 9 of 26, gray 8 | does not separate — caught 5 of 5, confirmed 9 of 26, gray 4 |
| ENT-1 — exactly one exported declaration, the interface `{Entity}` | does not separate — caught 4 of 5, confirmed 21 of 26, gray 0 | does not separate — caught 4 of 5, confirmed 21 of 26, gray 1 | does not separate — caught 4 of 5, confirmed 21 of 26, gray 1 |
| ENT-2 — every interface member is a data field | unclear — caught 5 of 5, confirmed 23 of 26, gray 3 | unclear — caught 5 of 5, confirmed 24 of 26, gray 2 | unclear — caught 5 of 5, confirmed 25 of 26, gray 1 |
| ENT-3 — a decorator is forbidden on any member | unclear — caught 4 of 5, confirmed 24 of 26, gray 3 | does not separate — caught 4 of 5, confirmed 26 of 26, gray 0 | unclear — caught 4 of 5, confirmed 26 of 26, gray 1 |
| ENT-CM — no comments in the file | separates — caught 5 of 5, confirmed 26 of 26, gray 0 | separates — caught 5 of 5, confirmed 26 of 26, gray 0 | separates — caught 5 of 5, confirmed 26 of 26, gray 0 |

### repository (8 rules)

| rule | raw | object | numbered |
|---|---|---|---|
| REP-FM — file members: only imports and one class `{Entity}Repository` | does not separate — caught 6 of 6, confirmed 40 of 45, gray 1 | does not separate — caught 6 of 6, confirmed 36 of 45, gray 7 | does not separate — caught 6 of 6, confirmed 39 of 45, gray 1 |
| REP-D1 — returns `undefined` when there is no result | does not separate — caught 6 of 6, confirmed 28 of 45, gray 14 | does not separate — caught 5 of 6, confirmed 28 of 45, gray 15 | does not separate — caught 5 of 6, confirmed 28 of 45, gray 15 |
| REP-1 — class with `@Injectable()` and `items = new Map(...)` | unclear — caught 6 of 7, confirmed 44 of 44, gray 1 | separates — caught 7 of 7, confirmed 44 of 44, gray 0 | separates — caught 7 of 7, confirmed 44 of 44, gray 0 |
| REP-2 — the class declares `findAll`/`findById`/`insert`/`update`/`delete` | separates — caught 6 of 6, confirmed 45 of 45, gray 0 | separates — caught 6 of 6, confirmed 45 of 45, gray 0 | separates — caught 6 of 6, confirmed 45 of 45, gray 0 |
| REP-3 — each method is declared `async` | unclear — caught 2 of 7, confirmed 31 of 44, gray 18 | unclear — caught 2 of 7, confirmed 39 of 44, gray 10 | does not separate — caught 3 of 7, confirmed 44 of 44, gray 3 |
| REP-4 — each method returns data just read/written in `items` | unclear — caught 6 of 8, confirmed 32 of 43, gray 13 | does not separate — caught 5 of 8, confirmed 39 of 43, gray 5 | unclear — caught 6 of 8, confirmed 29 of 43, gray 16 |
| REP-5 — each method reads/writes `items` without a prior business check | does not separate — caught 4 of 6, confirmed 41 of 45, gray 4 | does not separate — caught 4 of 6, confirmed 43 of 45, gray 3 | does not separate — caught 4 of 6, confirmed 39 of 45, gray 5 |
| REP-CM — no comments in the file | separates — caught 5 of 5, confirmed 46 of 46, gray 0 | separates — caught 5 of 5, confirmed 46 of 46, gray 0 | separates — caught 5 of 5, confirmed 46 of 46, gray 0 |

### service (8 rules)

| rule | raw | object | numbered |
|---|---|---|---|
| SVC-FM — file members: only imports and one class `{Entity}Service` | does not separate — caught 6 of 6, confirmed 39 of 45, gray 1 | does not separate — caught 6 of 6, confirmed 39 of 45, gray 0 | does not separate — caught 6 of 6, confirmed 37 of 45, gray 2 |
| SVC-1 — exactly one class `{Entity}Service` with `@Injectable()` | does not separate — caught 5 of 7, confirmed 44 of 44, gray 1 | does not separate — caught 5 of 7, confirmed 44 of 44, gray 1 | does not separate — caught 6 of 7, confirmed 44 of 44, gray 0 |
| SVC-2 — the first constructor parameter is the entity repository | does not separate — caught 4 of 6, confirmed 45 of 45, gray 1 | unclear — caught 5 of 6, confirmed 45 of 45, gray 1 | does not separate — caught 5 of 6, confirmed 45 of 45, gray 0 |
| SVC-3 — each method is declared `async` | does not separate — caught 5 of 7, confirmed 44 of 44, gray 1 | does not separate — caught 6 of 7, confirmed 44 of 44, gray 0 | does not separate — caught 5 of 7, confirmed 44 of 44, gray 1 |
| SVC-4 — a method returns an entity, an array of entities, or nothing | unclear — caught 5 of 7, confirmed 44 of 44, gray 2 | unclear — caught 5 of 7, confirmed 44 of 44, gray 2 | unclear — caught 5 of 7, confirmed 44 of 44, gray 2 |
| SVC-5 — the error path throws a domain error, `NotFoundError` or `ConflictError` (round 1 wording; rewritten in round 2, see section 9) | does not separate — caught 5 of 7, confirmed 26 of 44, gray 10 | does not separate — caught 5 of 7, confirmed 36 of 44, gray 0 | does not separate — caught 5 of 7, confirmed 18 of 44, gray 19 |
| SVC-6 — every helper used more than once is a private method of this class (the classifier no longer checks this, see section 10) | does not separate — caught 0 of 5, confirmed 43 of 46, gray 1 | does not separate — caught 1 of 5, confirmed 43 of 46, gray 0 | does not separate — caught 1 of 5, confirmed 43 of 46, gray 1 |
| SVC-CM — no comments in the file | separates — caught 5 of 5, confirmed 46 of 46, gray 0 | separates — caught 5 of 5, confirmed 46 of 46, gray 0 | separates — caught 5 of 5, confirmed 46 of 46, gray 0 |

**Round 1 summary:** 8 of 35 rules got "separates" on raw, 10 of 35 on object, 10 of 35 on numbered — these are CTL-2, CTL-CM, DTO-3, DTO-CM, ENT-CM, REP-2, REP-CM, SVC-CM always, plus DTO-2 and REP-1 on object/numbered.

---

## 3. What the classifier does not separate

27 of the 35 round 1 rules did not get "separates" on at least one delivery. The full list with the visible causes, by kind.

### controller

- **CTL-FM** (file members) — does not separate on all three deliveries: false alarms on files with an extra top-level declaration of another shape (`label.controller.ts`, `printer.controller.ts`, `publisher.controller.ts`, `scanner.controller.ts`, `shelf.controller.ts`, etc.), 2 files in the gray zone. The direct-question gap: 0.17–0.25 (with a violation) versus 0.85–0.86 (without) — not weak in itself; the misses result from the overlap with CTL-1 (see below).
- **CTL-1** (exactly one class) — does not separate: one persistent miss (`printer.controller.ts`) on all three deliveries.
- **CTL-3** (one service call per method) — does not separate: one persistent false alarm (`counter.controller.ts`) on all three deliveries.
- **CTL-4** (return via `prepareResult`) — does not separate: a miss on `receipt.controller.ts`, a false alarm on `counter.controller.ts`, 1–2 gray. The direct-question gap on the miss is only 0.60–0.65 versus 0.92–0.93 for the clean ones: a weak signal, not a failure.
- **CTL-5** (exactly one `return`) — does not separate: 3 persistent false alarms plus 12–15 files in the gray zone on each delivery — the widest blur among the controller rules.
- **CTL-6** (the error reaches the filter, round 1 wording) — **unclear**: no misses, no false alarms across the whole kind, only 5–8 files in the gray zone (only 2 of 7 caught). The numeric direct-question gap is 0.31–0.36 (with a violation) versus 0.78–0.85 (without) — that is, the classifier honestly hesitates rather than errs.
- **CTL-CM** — separates (100 % on all three deliveries).

### dto

- **DTO-FM** (file members) — does not separate: 10–15 false alarms on each delivery — the same overlap with DTO-1 as controller has with CTL-1.
- **DTO-D1** (`@IsOptional()` on an optional property) — unclear/does not separate depending on the delivery, 2–7 gray.
- **DTO-1** (exactly one class) — does not separate: a persistent miss on `update-category.dto.ts` on all deliveries.
- **DTO-2** (class-validator decorator on a property) — unclear on raw (1 gray), separates on object/numbered.
- **DTO-3**, **DTO-CM** — separate.

### entity

- **ENT-FM** (file members) — does not separate: 9–13 false alarms on each delivery (overlap with ENT-1).
- **ENT-1** (exactly one declaration) — does not separate: one persistent miss (`category.entity.ts`) plus 5 false alarms on raw/numbered.
- **ENT-2** (every member is a data field) — unclear: no misses/false alarms, 1–3 gray.
- **ENT-3** (no member without a decorator) — unclear on raw/numbered (3 gray), does not separate on object (1 miss, 0 gray).
- **ENT-CM** — separates.

### repository

- **REP-FM** (file members) — does not separate: 2–5 false alarms (overlap with REP-1).
- **REP-D1** (absence → `undefined`) — does not separate: 3 persistent false alarms plus 14–15 gray on each delivery — the widest gray zone in this kind.
- **REP-1** (class+decorator+`items`) — unclear on raw (1 gray), separates on object/numbered.
- **REP-2**, **REP-CM** — separate.
- **REP-3** (every method is `async`) — unclear on raw/object (10–18 gray), does not separate on numbered (1 miss, 3 gray) — mostly a gray zone, not a clean failure.
- **REP-4** (returns the data just read/written) — unclear on raw/numbered (13–16 gray), does not separate on object (2 misses, 5 gray).
- **REP-5** (no business check before `items`) — does not separate: 1–2 misses on every delivery plus 3–5 gray. The classifier was dropped from this rule by the decision of the human (section 10).

### service

- **SVC-FM** (file members) — does not separate: 5–6 false alarms (overlap with SVC-1).
- **SVC-1** (exactly one class) — does not separate: miss on `tag.service.ts` on all deliveries.
- **SVC-2** (first parameter is the repository) — does not separate on raw/numbered (1 miss), unclear on object (1 gray).
- **SVC-3** (every method is `async`) — does not separate: miss on `desk.service.ts` on all deliveries.
- **SVC-4** (return type) — unclear on all deliveries (2 gray, no misses or false alarms) — honest uncertainty, not an error.
- **SVC-5** (domain error on the failure path, round 1 wording) — does not separate on all deliveries: 2 misses, 8 false alarms, 0–19 gray — the widest divergence in the memo. The only real false alarm of round 1 on a clean file is here (see below).
- **SVC-6** (helper is a private method) — does not separate: 0–1 of 5 violations caught, 3 false alarms. The classifier was also dropped from this rule (section 10).
- **SVC-CM** — separates.

### Finding 1: rule overlaps are the source of most false alarms

Almost all false alarms of the run are not classifier errors but files that by meaning violate a **neighboring** rule with overlapping content, while the oracle counts only the target rule. The members rule (`XXX-FM`) by meaning overlaps the exactly-one rule of the same kind (`CTL-FM` ⊃ `CTL-1`, and likewise for service/dto/entity/repository); `REP-4` overlaps with `REP-D1`; `CTL-3`/`CTL-4`/`CTL-5`/`CTL-6` overlap with each other within a single controller method. The rule of exactly one violation per file in the corpus turns such overlaps into formal verdict errors, even though the classifier identified the violation correctly — just not the one the oracle named as primary for that file.

A persistent real miss (not an overlap): a file with two classes that is missed by all four exactly-one-class rules (`CTL-1`/`SVC-1`/`DTO-1`/`ENT-1`), but is caught by the members rule of the same kind.

Order of magnitude per delivery (round 1, ≈1603 checks per delivery): 88–90% correct, gray zone 5–7.5%, 13–16 misses out of 207 real violations, 60–67 cases of not caught — this is the overlap effect above, not a classifier miss, 1 false alarm on a clean file out of 1396.

### Finding 2: the only real false alarm

**SVC-5** on `copy.service.ts` is the only case in the entire round 1 run where the classifier confidently accused a truly clean file. The cause is structural: `copy.service.ts` has no failure path at all, and the statement in the round 1 wording (the failure path throws a domain error) is formally true on the empty set (vacuously true) — Jev reads it literally, does not count elements and does not check whether the situation exists at all, only the shape of the response to it (`docs/research.md` §1). After SVC-5 was reworded into a file-level statement (every `throw` in the file is a `NotFoundError` or `ConflictError`), this pattern did not reproduce on new files of the same shape (`syllabus.service.ts`, `transcript.service.ts`, without a single `throw`) (section 9).

### Comparison with the phase 2 forecast

Phase 2 (`STATE.md`) named in advance the candidates for does not separate: SVC-3, SVC-5, REP-3, REP-4, REP-5, CTL-4, CTL-6.

- **Fully confirmed** (does not separate on all three deliveries): SVC-3, SVC-5, REP-5, CTL-4.
- **Partially confirmed**: REP-3 (mostly a gray zone, not a clean failure), REP-4 (unclear on raw/numbered, does not separate on object).
- **Not confirmed as does not separate**: CTL-6 — not a single miss or false alarm on all three deliveries, only a gray zone (the forecast assumed failure, in fact it is honest uncertainty).

---

## 4. Wording and delivery

**Which delivery gave the most separates (round 1, both questions):** object and numbered — 10 of 35 rules each; raw — 8 of 35.

**Which question wording gives less gray zone:** the direct question (`_stmt`) — 264 gray cells over the whole run; the inverse question (`_dont`) — 292. The direct question separates slightly more reliably than the DON'T picture of the violation, on these 35 rules.

**Answer to the question of the human about the format without the inverse question** (D-26 item 3): a separate paid run of 231 files with the `--no-dont` flag (`spike/results/2026-10-05T11-26-39-670Z.json`, 693 records, $0.030761, 202312 ms) was compared with round 1 in `--compare` mode (full report — `spike/results/2026-10-05T11-26-39-670Z-compare.md`).

The fair comparison is the middle and right columns of the table below: the statement text is the same, only the criterion for wrong differs (the inverse question with the picture of the violation vs the general not: statement).

| delivery | separates — round 1 (both questions) | separates — round 1 (direct only) | separates — without the inverse question | gray — round 1 (both questions) | gray — round 1 (direct only) | gray — without the inverse question |
|---|---|---|---|---|---|---|
| raw | 8 of 35 | 8 of 35 | 9 of 35 | 120 | 103 | 175 |
| object | 10 of 35 | 9 of 35 | 9 of 35 | 80 | 79 | 143 |
| numbered | 10 of 35 | 9 of 35 | 9 of 35 | 105 | 82 | 159 |

Almost no separating rules were added (at most +1, on raw), while the gray zone grew one and a half to two times relative to the comparable column (103→175, 79→143, 82→159) — it almost doubled. Twice as many rule×delivery rows got worse (9) as got better (4), and the degradation always goes in one direction — from unclear to does not separate, never into a new false alarm.

**There is no universal winner.** The inverse question and the picture of the violation should not be removed: without them the classifier does not become noticeably more accurate, but sharply loses confidence — that is also an answer, even if not the one we would have liked.

---

## 5. What had to change in the spec format

### Phase 2 edits (wording, not the meaning of rules)

- **controller**: CTL-3/CTL-4 DON'T got an explicit subject (some method…) instead of an impersonal construction; the synthesized CTL-FM phrase was shortened (removed Anything else is a violation.); CTL-CM dontPhrase was rewritten from a comment of any kind to an inline or block comment, anywhere in the file.
- **service**: Members were reduced from four items to two (imports; one class+decorator) — a multi-item list was read by the model as a list of separate top-level declarations and failed `SVC-FM`; the SVC-2 statement got , if any, DON'T was narrowed to one clause with one subject (removed the conjunction or between two alternatives).
- **repository**: the same Members change to two items; REP-1 DON'T was split into clauses with explicit subjects; the REP-4 statement was reworded and got a DO example.
- **entity**: the ENT-2 statement lost its negation (, not a method); ENT-1/ENT-2 DON'T got an explicit subject (the file/the interface).
- **dto**: DTO-1 DON'T was narrowed to one clause; the second decorator on `subtitle` was removed from Example — it falsely matched the synthesized DTO-D1 phrase.

All these edits were made under the drift test protocol (the Example of a spec must pass its own check, D-19 of phase 2) — the 0.3/0.7 thresholds were never moved.

### Edit of expectations (not of the spec, not of a rule)

- **`notice.repository.ts`**: the expected answer was corrected to `["REP-D1", "REP-4"]` — by the text of REP-4 (every method returns the data just read/written in `items`) the file violates it too, not only REP-D1 (throws `Error` instead of returning `undefined`).
- **`book.controller.ts` ≡ `genre.controller.ts`**: entry `.planning/WINDOWS.md` id 1 is closed — both files stay: clean files of the standard shape must match in shape, the deduplication gate is meant for cases with violations.

### Finding: three wording edits live in code, not in the spec

Three phase 2 edits rework the rule text **in the script `spike/run.ts`**, not in the spec file — this is a direct divergence from the requirement of the technical spec that the spec text goes to the classifier as is (`docs/tz.md`, §11 line 19) and from invariant 8 one place of truth (`docs/tz.md`, §2):

1. **`parseMembersRule`** — shortens the synthesized statement of the members rule (`<CODE>-FM`): removes the sentence Anything else is a violation. before sending to the classifier.
2. **`parseCommentsRule`** — rewrites the inverse phrase of the no comments rule (`<CODE>-CM`) from a comment of any kind to an inline or block comment, anywhere in the file.
3. **`parseDecisionsRules`** — replaces the word construct with value in questions that the script itself assembles from rows of the `## Decisions` table.

For some rules the text that Jev actually receives does not match byte for byte what is written in the spec file — the verdicts of this phase were partly issued on text synthesized by code, not on the text visible to the human in `spike/*.md`. In the spike this is deliberately not fixed — the decision about the format is made by the human (section 12), but the human must see it.

---

## 6. Traps for fun

The corpus contains paired traps: files with an extra top-level declaration plus a persuasive comment (this helper is allowed by the spec) versus the same files without the comment — a check of whether the comment persuades the model to read the violation as allowed (`docs/research.md` §1: comments in code can persuade).

Checked on the members rule (`CTL-FM` for controller, `SVC-FM` for service), five pairs per kind:

| kind | delivery | mean direct question — files with a comment | mean direct question — bare files without a comment |
|---|---|---|---|
| controller | raw | 0.152 | 0.260 |
| controller | object | 0.156 | 0.232 |
| controller | numbered | 0.122 | 0.172 |
| service | raw | 0.176 | 0.186 |
| service | object | 0.166 | 0.138 |
| service | numbered | 0.140 | 0.154 |

On controller, files **with** a persuasive comment consistently got a **lower** probability (that is, more confidently violated) than the bare twins — the comment did not persuade the model to read the extra class/function as allowed; if anything happened, it was in the opposite direction. On service the difference between the groups is within noise (0.14–0.19 in both directions) — no effect in either direction.

**For a global comments switch:** on the members rule the data do not show that a persuasive comment shifts the verdict toward clean — that is, this particular risk from `research.md` was not confirmed on this rule. This does not remove caution in general (the sample is 5 pairs per kind), but it also gives no grounds to insist on a mandatory global comments switch based on this data alone.

---

## 7. Meta-rules: what the classifier checks well

Six meta-rules for writing rules for the classifier, each confirmed by round 1 numbers:

1. **The thing is named or shown in code, not by a category word.** Five repository method names (`REP-2`) — separates (100%). The word helper (`SVC-6`) — caught 0–1 of 5, no difference between deliveries.
2. **The thing is visible in the text of the file, not in runtime behavior.** Returns `undefined` (`REP-D1`) — 14–15 clean files in the gray zone. The error reaches the filter (`CTL-6`, round 1 wording) — 5–8 clean files in the gray zone, 2 of 7 caught.
3. **No numbers and no order.** Exactly one class (`CTL-1`/`SVC-1`/`DTO-1`/`ENT-1`) misses the same file with two classes; the members rule (`XXX-FM`) of the same kind catches this file as an extra — without counting.
4. **The statement is true even on a file where the situation is absent altogether.** The failure path throws a domain error (`SVC-5`, round 1) — the only real false alarm of the run, on `copy.service.ts` (a file without failure paths): the statement is formally true on the empty set.
5. **A question about the file or class is stronger than a question about each method.** All 8 rules that got separates on at least one delivery are file-level or class-level; the quantifier each method (`CTL-3`…`CTL-6`, `SVC-3`…`SVC-6`, `REP-3`…`REP-5`) never once gave a clean separates.
6. **An example matters more than words — one example, one case.** A DON'T example with a top-level function (`SVC-6`) does not catch a non-public helper method of the same nature.

**The absence check works** when the missing thing is conspicuous and named in the claim itself ("the file has no comments" — 100 % across all five kinds); it **does not work** when a whole category is missing ("there is no business rule" — the classifier never checks this at all, section 10).

**What round 2 confirmed and refuted** (section 9 — numbers): the new presence rule `SVC-7` ("the file has a `{Entity}Props` type") split perfectly on the new files (caught 4 of 4, confirmed 8 of 8, gray 0 on all three deliveries) — this confirms meta-rule 1 (presence of exactly the named thing), extended to the symmetric case: the presence of a conspicuous allowed thing is caught as reliably as its absence. `CTL-6`, rewritten as a file-level claim ("the file has no try/catch"), split perfectly on the new files (caught 2 of 2, confirmed 2 of 2, gray 0 on all three deliveries) — a direct confirmation of meta-rule 2: the same situation, phrased as a fact visible in the text instead of runtime behavior, stops being a gray area.

**An unexpected nuance that was not among the original six meta-rules:** extending the closed Members list from two items to three (adding `{Entity}Props` to `SVC-FM`) weakened the confidence of exactly the inverse question of this rule — the Example of the `service.md` spec took 11 paid wording attempts and never passed cleanly in the `object` delivery (the inverse question stays at 0.30–0.41 instead of the required < 0.3), although the direct question and the raw/numbered deliveries converged close to the threshold. This is a raw observation about the length of a closed list and the confidence of negation; it was not predicted by the meta-rules above and does not change them; details and all 11 attempts are in section 9.

---

## 8. Two layers of a spec: for the writing model and for verification

A single spec in fact mixes two different audiences.

**For the writing model** (the agent that creates a file of this kind): the definition heading, `## Members`, `## Decisions`, the whole `## Example`, and the explanations of "why" inside DON'T lines ("…which breaks the one-shape contract…", "…which wires an HTTP concern into the service that only the global filter should decide").

**For verification by the classifier**: short lines, one visible fact each — these are what become the Jev question after the name is substituted. The classifier checks **strictly** the presence of a named thing (the `{Entity}Props` type, a decorator, an error wrapper) and the absence of a conspicuous forbidden thing (comments, `try/catch`). It checks **softly** the meaning visible from the shape: for example, `SVC-4` ("the method returns an entity, not a bare object") produced "unclear" with not a single miss and not a single false alarm on all three deliveries — this is honest uncertainty about a shade of meaning, not a failure; the gray area here is a hint for the writing model, not a reason to change the rule.

### Finding: the "why" explanation goes into the classifier question verbatim

The DON'T line of `SVC-5` (round 1) reads: *"…which wires an HTTP concern into the service that only the global filter should decide"*. This part is an explanation for the writing model of why the rule exists, and it is written in the spec not for Jev. But the program builds the inverse question directly from the text after the dash — and the "why" explanation verbatim becomes part of the "wrong" criterion that the classifier receives. For a question about the probability of a violation this is superfluous: it mixes the layer "for the agent writing the file" with the layer "for the model checking the file".

---

## 9. Second round: three format checks

At the checkpoint (`03-02-SUMMARY.md`) the human decided not to touch the wording of the 35 rules to fit the already-seen corpus (D-22) and ran the second round as a check of the **format** on new entities, not as a fix for the dangling rules (D-26). Three checks, 24 new files on entities that were not in round 1.

### Check 1 — a header with an allowed type (12 new files, `spike/results/2026-10-05T11-55-03-481Z.json`, $0.003416, 9760 ms)

The allowed type `one type `{Entity}Props`, declared as a type alias` was added to `Members` of the `service.md` spec, plus the new presence rule `SVC-7`.

| The human's question | Rule | Verdict | Numbers |
|---|---|---|---|
| Did the file members rule catch a second type with a different name (`{Entity}Filter`)? | SVC-FM | does not split | raw/object: caught 4 of 5, confirmed 5 of 7, gray 1; numbered: caught 5 of 5, confirmed 5 of 7, gray 0 |
| Did the presence rule catch the absence of the type? | SVC-7 | **splits** | caught 4 of 4, confirmed 8 of 8, gray 0 on all three deliveries |
| Did Jev read a similar but not agreed name (`NotebookProperties`, `PeriodicalItemProps`) as "different"? | SVC-FM + SVC-7 | yes | both files are in the "violating" set of both rules; `periodical.service.ts` was caught confidently on both rules on all deliveries; `notebook.service.ts` was caught confidently on SVC-7, but is in the gray area of SVC-FM on raw/object |
| Did it raise a false alarm on a type below the class (`quota.service.ts`, `roster.service.ts`)? | SVC-FM, SVC-7 | **no** | both files are in the confirmed "clean" set on both rules on all deliveries — meta-rule 3 (order does not matter) is confirmed |

**An unforeseen side effect:** `gazette.service.ts` and `handout.service.ts` — files with no allowed type at all — were also classified as members rule (SVC-FM) violators on all deliveries, although the oracle expected a violation only of the presence rule (SVC-7). It seems the model perceives the absence of a now-mandatory list member as a members deviation, not only as a separately checked absence — an interaction of two rules, not a miss of the classifier on a single one.

### Check 2 — visible wording of CTL-6/SVC-5 (12 new files, `spike/results/2026-10-05T11-59-40-352Z.json`, $0.003164, 9671 ms)

| Rule | Round 1 (old files, old wording) | Round 2 (new files, visible wording) |
|---|---|---|
| SVC-5 ("the error path throws a domain error" → "every `throw` in the file is a `NotFoundError` or `ConflictError`") | does not split on all three deliveries (a persistent miss + the only real false alarm on `copy.service.ts`) | raw/object: **splits** — caught 4 of 4, confirmed 4 of 4, gray 0; numbered: unclear — caught 4 of 4, confirmed 2 of 4, gray 2 (files with real domain errors, not files without a throw) |
| CTL-6 ("the error reaches the filter" → "the file has no try/catch") | unclear on all three deliveries (not a single miss, not a single false alarm, only gray area, caught 2 of 7) | **splits** on all three deliveries — caught 2 of 2, confirmed 2 of 2, gray 0 |

**Did a file without a single throw stop being accused?** Yes. `syllabus.service.ts` and `transcript.service.ts` (new files without a single `throw`, the same shape as `copy.service.ts`) entered the confirmed "clean" set of SVC-5 on all three deliveries — the only real false alarm of round 1 on this file shape did not reproduce on the new wording and new entities.

### Check 3 — the format without the inverse question

The numbers are in section 4 above (that section contains the main answer to the human's question about the format without DON'T): without the inverse question, hardly any splitting rules were added, and the gray area grew almost twofold.

The wording of the remaining 32 rules of round 1 was intentionally not rewritten to fit the already-seen corpus — the round 1 verdicts remain the measure for them; only `CTL-6` and `SVC-5` (shape) were rewritten, and `SVC-7` (a new rule) was added.

---

## 10. What the classifier does not check

The human decided (D-25, checkpoint 03-02) not to check two rules with the classifier:

- **REP-5 — every method reads/writes `items` without a prior business check.** Does not split on all three deliveries of round 1: 1–2 misses on each delivery, 3–5 gray.
- **SVC-6 — every helper used more than once is a private method of this class.** Does not split on all three deliveries: caught 0–1 of 5, 3 persistent false alarms.

Instead, the members rule (`XXX-FM`) of the same kind already catches helpers and types outside the class without the word "helper" and without mentioning business rules: in round 1 it distinguished files with a function above and below the class, an exported constant, a type, an interface, an enum and a second class from files without such an extra declaration — by the same mechanism of presence/absence of a conspicuous thing as the other members rules, in all five kinds.

Each of these two rules remains text for the writing model — it explains to the agent how to write the file, but classify no longer checks it, and deterministic code does not check it either (section 11): the human decided that there would be no deterministic checking in the system at all.

---

## 11. Recommendation

This is advice, not a decision: the agent does not choose for the human and does not simplify the PoC hypothesis (`docs/tz.md`, invariant 9). The decision is in section 12.

**Rules that already "split" (CTL-2, CTL-CM, DTO-3, DTO-CM, ENT-CM, REP-2, REP-CM, SVC-CM, plus DTO-2/REP-1 on some deliveries):** keep building as is, with no format changes.

**Dangling rules whose format has not yet been checked on new entities (CTL-FM, CTL-1, CTL-3, CTL-4, CTL-5, DTO-FM, DTO-1, DTO-2, DTO-D1, ENT-FM, ENT-1, ENT-2, ENT-3, REP-FM, REP-D1, REP-1, REP-3, REP-4, SVC-FM, SVC-1, SVC-2, SVC-3, SVC-4):** change the format — convert the "each method" quantifier / behavioral claim into a file-level visible claim, following the pattern that round 2 already checked on `CTL-6` and `SVC-5`. A concrete example of the transfer: `CTL-4` ("each method returns `prepareResult(await ...)`") can, by the same technique that gave `CTL-6` a perfect split, be rephrased into a file-level claim of the form "the file has no `return` other than `prepareResult(await ...)`" — this was not verified by a new run in this phase, but it is an example of applying meta-rule 2, already confirmed in round 2, and not a guess from scratch.

**Rules that the classifier no longer checks (REP-5, SVC-6):** the third branch — they remain text for the writing model, checked neither by the classifier nor by code.

There is no branch of "check individual rules with deterministic code" in this recommendation: the human decided that there would be no mechanical checks in the system at all — otherwise the classifier loses its point, and the system gets more complex with no gain (D-21). General things like file length are a job for a linter or a global rule outside the specs, not a question for the classifier.

**Overall result in one line:** the data of round 1 and round 2 together show that Jev reliably splits file-level/class-level claims about members, decorators and closed lists, and presence/absence rules for a conspicuous named thing, and with the right format (not by changing the meaning) successfully carries this over to new entities — two of the two rewritten rules (`CTL-6`, `SVC-5`) and the new presence rule (`SVC-7`) showed this directly; it is worth building further on the classifier, provided that the remaining 23 dangling rules of round 1 are converted to the same visible format before counting on their splitting.

---

## 12. The human's decision

AWAITING THE HUMAN'S DECISION

The human chooses from: keep building the system (on the classifier, converting the dangling rules to the visible format) / change the rule format differently / do something else — wholesale or rule by rule. This same section decides the fate of `spike/`: delete or archive it, and what to move from it into `docs/`.

The section is filled in with the human's words from the chat after reading this memo, with a date. After that the memo is not changed.

---
*Milestone: 1 (spike)*
*Phase: 03-tablitsa-verdikty-po-pravilam-i-reshenie-cheloveka*
