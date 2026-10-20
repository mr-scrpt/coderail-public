# How checks are worded for the service spec — what literally goes to Jev

Source: entry `book.service.ts` / delivery `raw` in `spike/results/2026-10-04T09-29-30-406Z.json`.
Percentages are the same as in `service.ru.md`: 153 checks per rule (51 files × 3 deliveries).

**Mechanics.** Jev receives the entire file text as is (the `state` field) and two questions per rule.
Question 1 — the rule statement: «true» = the rule text plus the DO example, «false» = the DON'T text plus its example.
Question 2 — DON'T only: «the file contains this». For each question Jev answers with a probability from 0 to 1.
A cell is «violated» if the statement is ≤ 0.3 **or** DON'T is ≥ 0.7; «clean» if the statement is ≥ 0.7 **and** DON'T is ≤ 0.3; otherwise it is gray zone.
`{Entity}` in the rule text is replaced with the name from the file being checked (`book.service.ts` → `BookService`).
The file code is not parsed — no AST, no regular expressions: only the rule text against the file text.

---

## SVC-FM — file members   (correct 87%, gray zone 2%, errors 11% — all on files violating SVC-1 / SVC-3 / SVC-CM)
Question 1 (statement):
> Every top-level declaration in the file is one of: imports; one class `BookService`, decorated with `@Injectable()`.
> true: same; false: something other than: imports; one class `BookService`, decorated with `@Injectable()`

Translation: «Every top-level declaration in the file is one of: imports; one class `BookService` decorated with `@Injectable()`». False: «something other than that».

Question 2 (DON'T):
> The file contains something other than: imports; one class `BookService`, decorated with `@Injectable()`

Translation: «The file contains something besides: imports; one class `BookService` with `@Injectable()`».

The text of this rule is assembled by the script from the Members section (the `parseMembersRule` function in `spike/run.ts`); its words are not in the spec.

## SVC-1 — exactly one class with a decorator   (correct 97%, gray zone 1%, errors 2%)
Question 1:
> exactly one exported class named `BookService` is preceded by an `@Injectable()` decorator
> true: + `@Injectable()\nexport class BookService {`
> false: a second class steals the file's single classification; a missing decorator leaves the service unregistered for injection + `export class BookService {`

Translation: «exactly one exported class named `BookService`, preceded by the `@Injectable()` decorator». False: «a second class takes away the single classification of the file; a missing decorator leaves the service unregistered».

Question 2:
> a second class steals the file's single classification; a missing decorator leaves the service unregistered for injection
> true: `export class BookService {`

The only miss is `tag.service.ts` with two classes: the words «exactly one» sit in the middle of the phrase, and Jev looks at the name and the decorator.

## SVC-2 — constructor parameter order   (correct 97%, gray zone 1%, errors 1%)
Question 1:
> the constructor's first parameter is `private readonly bookRepository: BookRepository`; every further parameter, if any, is a service of another module
> true: + `constructor(private readonly bookRepository: BookRepository, private readonly authorService: AuthorService) {}`
> false: the repository parameter comes after another parameter instead of first, which hides the file's one real storage dependency behind an arbitrary order + example with the reverse order

Translation: «the first constructor parameter is `private readonly bookRepository: BookRepository`; each following one, if any, is a service of another module». False: «the repository comes after another parameter instead of first».

Question 2:
> the repository parameter comes after another parameter instead of first, which hides the file's one real storage dependency behind an arbitrary order
> true: `constructor(private readonly authorService: AuthorService, private readonly bookRepository: BookRepository) {}`

The only miss is `slip.service.ts`: the order is correct, but the second parameter is a repository, not a service; DON'T describes a different violation.

## SVC-3 — method is declared async   (correct 97%, gray zone 1%, errors 2%)
Question 1:
> the method is declared async
> true: same; false: some method is declared without `async`, which breaks the one-shape contract the repository's async interface requires + example `findById(id: string) { return this.bookRepository.findById(id); }`

Translation: «the method is declared `async`». False: «some method is declared without `async`, which breaks the single shape for the async repository interface».

Question 2:
> some method is declared without `async`, which breaks the one-shape contract the repository's async interface requires
> true: the same example

The only miss is `desk.service.ts`: the only thing without `async` is a private synchronous helper.

## SVC-4 — what a method returns   (correct 96%, gray zone 4%, errors 0%)
Question 1:
> the method returns an entity, an array of entities, or nothing
> false: some method returns a DTO, a plain object literal, or an HTTP-specific shape, which pushes a response concern into the service + example `return { data: book };`

Translation: «the method returns an entity, an array of entities, or nothing». False: «some method returns a DTO, an object literal, or an HTTP shape, pushing a response concern into the service».

Question 2:
> some method returns a DTO, a plain object literal, or an HTTP-specific shape, which pushes a response concern into the service

## SVC-5 — the error path throws a domain error   (correct 62%, gray zone 19%, errors 19%)
Question 1:
> a failure path throws a domain error, `NotFoundError` or `ConflictError`
> true: + example with `if (!book) throw new NotFoundError('book');`
> false: some method's failure path throws `HttpException` or a framework-specific exception, which wires an HTTP concern into the service that only the global filter should decide + example with `throw new HttpException('not found', 404);`

Translation: «the error path throws a domain error — `NotFoundError` or `ConflictError`». False: «the error path of some method throws `HttpException` or a framework exception».

Question 2:
> some method's failure path throws `HttpException` or a framework-specific exception, which wires an HTTP concern into the service that only the global filter should decide

Why it is weak: the misses `invoice` (throws a plain `Error`) and `ledger` (returns `null`) — DON'T names only `HttpException`, and these cases are not in it. The false alarm on the clean `copy` — the file has no error path at all, and the statement «the error path throws…» turns out false by vacuity. 24 files in the gray zone — Jev is unsure when a file has both domain errors and something else.

## SVC-6 — helpers only as private methods   (correct 86%, gray zone 1%, errors 13%)
Question 1:
> every helper used by more than one statement is a private method of this class
> false: a top-level helper function hides service logic outside the class the spec describes + example with `function normalizeTitle(...)` above the class

Translation: «every helper used by more than one expression is a private method of this class». False: «a top-level helper function hides service logic outside the class».

Question 2:
> a top-level helper function hides service logic outside the class the spec describes

Why it is weak: 11 of 15 violations are not caught — `voucher` (has a method, but it is not `private`), `notice` (helper as an arrow property), `reminder` (private getter), `token`. DON'T only mentions a top-level function, and Jev looks for exactly that.

## SVC-CM — no comments   (correct 100 %, gray zone 0 %, errors 0 %)
Question 1:
> The file contains no comments.
> wrong: an inline or block comment, anywhere in the file

Question 2:
> The file contains an inline or block comment, anywhere in the file

Translation: "The file contains no comments" / "The file has an inline or block comment, anywhere". The script builds this rule from the `comments: false` flag.
