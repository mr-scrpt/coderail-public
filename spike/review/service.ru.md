<!-- Translation of spike/service.md one to one, section by section. In parentheses after each rule —
the result of the 2026-10-04 exam (spike/results/2026-10-04T09-29-30-406Z.json):
51 service files × 3 delivery methods = 153 checks per rule.
"correct" — the answer matched the labeling; "gray zone" — Jev is not sure (between 0.3 and 0.7);
"errors" — the answer did not match. Separately marked when an "error" is a file
that by labeling violates a neighboring rule, but by meaning violates this one too. -->

---
kind: service                 # file kind
code: SVC                     # prefix of rule codes
paths: ["*.service.ts"]       # which files the spec applies to (by name)
status: draft
version: 1
max-lines: 150                # file length limit
comments: false               # comments are forbidden → rule SVC-CM
---
# service — a class that holds the business rules of its module, calls its own repository and the services of other modules, and knows nothing about transport

## Members   → rule SVC-FM   (correct 87 %, gray zone 2 %, errors 11 % — all 17 errors are on files that by labeling violate SVC-1 or SVC-3/SVC-CM; there are no errors on clean files)
Everything a file may contain; anything else is a violation of [SVC-FM]:
- imports
- one `{Entity}Service` class with the `@Injectable()` decorator

## Decisions
| When… | Use… | Rule |
|---|---|---|
(for the service the table is empty; for dto and repository its rows become `-D1` rules)

## Rules

### SVC-1 · class: exactly one exported class named `{Entity}Service`, preceded by the `@Injectable()` decorator   (correct 97 %, gray zone 1 %, errors 2 % — one file `tag`, with two exported classes; 3 errors = the same file in all three deliveries)
DO
```ts
@Injectable()
export class BookService {
```
DON'T — a second class takes away the file's only classification; a missing decorator leaves the service unregistered for injection
```ts
export class BookService {
```

### SVC-2 · class: the first constructor parameter is `private readonly {entityCamel}Repository: {Entity}Repository`; every following parameter, if any, is a service of another module   (correct 97 %, gray zone 1 %, errors 1 % — file `slip`, where the second parameter is also a repository)
DO
```ts
constructor(private readonly bookRepository: BookRepository, private readonly authorService: AuthorService) {}
```
DON'T — the repository parameter comes after another parameter instead of first, and the file's only real dependency on storage hides behind an arbitrary order
```ts
constructor(private readonly authorService: AuthorService, private readonly bookRepository: BookRepository) {}
```

### SVC-3 · every method: the method is declared `async`   (correct 97 %, gray zone 1 %, errors 2 % — file `desk`, where only the private helper is not async)
DON'T — some method is declared without `async`, which breaks the uniform shape that the asynchronous repository interface requires
```ts
findById(id: string) {
  return this.bookRepository.findById(id);
}
```

### SVC-4 · every method: the method returns an entity, an array of entities, or nothing   (correct 96 %, gray zone 4 %, errors 0 %)
DON'T — some method returns a DTO, an object literal, or an HTTP-specific shape, which pushes the response concern into the service
```ts
async findById(id: string) {
  const book = await this.bookRepository.findById(id);
  return { data: book };
}
```

### SVC-5 · every method: the error path throws a domain error — `NotFoundError` or `ConflictError`   (correct 62 %, gray zone 19 %, errors 19 % — misses `invoice` (throws a plain `Error`) and `ledger` (returns `null`); a false alarm on the clean `copy`, which has no error paths at all; 21 more errors on files that violate SVC-2/3/4)
DO
```ts
async findById(id: string) {
  const book = await this.bookRepository.findById(id);
  if (!book) throw new NotFoundError('book');
  return book;
}
```
DON'T — the error path of some method throws `HttpException` or a framework exception, which bakes into the service an HTTP concern that only the global filter should handle
```ts
async findById(id: string) {
  const book = await this.bookRepository.findById(id);
  if (!book) throw new HttpException('not found', 404);
  return book;
}
```

### SVC-6 · class: every helper used by more than one expression is a private method of that class   (correct 86 %, gray zone 1 %, errors 13 % — misses `voucher` (method is not `private`), `notice` (helper is an arrow property), `reminder` (private getter), `token`: 11 of 15 violations are not caught; 9 errors on files that violate SVC-FM)
DON'T — a top-level helper function hides the service logic outside the class that the spec describes
```ts
function normalizeTitle(title: string): string {
  return title.trim();
}

@Injectable()
export class BookService {
```

### SVC-CM · the file contains no comments   (correct 100 %, gray zone 0 %, errors 0 %) — the rule is not written in the spec, the script builds it from `comments: false` in the header

## Example
A golden file; the `--example` mode runs it through all rules, and everything must be "clean".
```ts
@Injectable()
export class BookService {
  constructor(private readonly bookRepository: BookRepository) {}

  async findAll(): Promise<Book[]> {
    return this.bookRepository.findAll();
  }

  async findById(id: string): Promise<Book> {
    const book = await this.bookRepository.findById(id);
    if (!book) throw new NotFoundError('book');
    return book;
  }

  async create(data: Book): Promise<Book> {
    return this.bookRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const book = await this.bookRepository.findById(id);
    if (!book) throw new NotFoundError('book');
    await this.bookRepository.delete(id);
  }
}
```
