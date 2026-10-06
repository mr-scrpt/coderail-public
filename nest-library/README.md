# nest-library — draft for approval

A golden mini-project of the architecture: NestJS 11, TypeScript strict, in-memory storage, not a single seeded shape violation. It is not a product — it is material for discussion: the human reads the document together with the code, edits whatever they disagree with, and after the edits the document becomes the basis of appendix B of technical spec v0.4 and of the specs of the next phase (specs for the kinds and the corpus of files with violations are not part of this phase — they are written separately, after approval).

## How to build and run

```
npm install
npm run build
npm run smoke
npm start
```

`npm run build` compiles the project with strict `tsc` into `dist/`. `npm run smoke` starts the application in-process (no separate port and no network except local HTTP) and goes through six cases in a row:

1. create a book (`POST /books` → 201);
2. read it (`GET /books/:id` → 200, same fields);
3. read an unknown book (`GET /books/unknown` → 404);
4. loan a book to a member (`POST /loans` → 201);
5. loan the same book again (`POST /loans` → 409 — the book is already loaned);
6. loan an unknown book (`POST /loans` → 404).

Any mismatch gives a non-zero exit code and a line with the word `FAILED`; on a full match it prints `SMOKE PASSED 6/6`. `npm start` starts the application on port 3000 for manual checking by hand.

## Kinds table

| Suffix | What is in the file | What must be in the header | What it imports | Main method |
|---|---|---|---|---|
| `entity` | One exported entity interface — fields only, no methods | — | Nothing | — |
| `repo-result` | One exported type alias — the return value of one repository method | — | `import type` of the entity from its `entity` file, and nothing else | — |
| `repository` | The storage `private readonly items = new Map<string, {Entity}>()` and its access methods | — (no interfaces or types) | — | async access methods (`insert`, `find...`), return type from its own `repo-result` file |
| `service` | A use case class with a constructor taking repositories and one `Pipeline` chain of private steps | exported `*Command` (input) and `*Dto` (result); non-exported `*Ctx` — step contexts, some extend the previous one via `extends` | `Pipeline`, `AppResult`/`ok`/`err`, repositories, the entity (`import type`) | `execute` — the only public method |
| `mapper` | One function that turns a request into a service command | exported `*Request` | `import type` of the command from the service file, and nothing else | `to{Action}{Entity}Command` |
| `controller` | A route class with a private response mapper for each public method | only exported `*Response`, one per method | `unwrap` from `shared/app-result`, service(s), the request mapper | route method (`create`, `get`...) — exactly two expressions: a service call and a call to the private response mapper |

A file name has the form `<name>.<kind>.ts`: the kind is the second-to-last dot-separated element of the name, the entity and action name is the first element. Modules (`*.module.ts`), bootstrap (`main.ts`, `app.ts`, `app.module.ts`), the shared layer `src/shared/` and the run `test/smoke.ts` have no kind and are not covered by specs in the next phase.

Modules live in `src/modules/<module>/`: inside a module the files are arranged by layer — `domain/` (entity), `application/` (services), `infrastructure/` (repository and its `repo-result` files), `http/` (controller and request mappers), and `<module>.module.ts` sits in the module root.

## Project file list

**`src/shared/` (outside kinds):**
- `nest-library/src/shared/app-result.ts`
- `nest-library/src/shared/pipeline.ts`
- `nest-library/src/shared/app-error.filter.ts`

**Bootstrap (outside kinds):**
- `nest-library/src/app.ts`
- `nest-library/src/app.module.ts`
- `nest-library/src/main.ts`

**`src/modules/book/`:**
- `nest-library/src/modules/book/domain/book.entity.ts`
- `nest-library/src/modules/book/infrastructure/insert-book.repo-result.ts`
- `nest-library/src/modules/book/infrastructure/find-book-by-id.repo-result.ts`
- `nest-library/src/modules/book/infrastructure/book.repository.ts`
- `nest-library/src/modules/book/application/create-book.service.ts`
- `nest-library/src/modules/book/application/get-book.service.ts`
- `nest-library/src/modules/book/http/create-book.mapper.ts`
- `nest-library/src/modules/book/http/get-book.mapper.ts`
- `nest-library/src/modules/book/http/book.controller.ts`
- `nest-library/src/modules/book/book.module.ts` (outside kinds)

**`src/modules/loan/`:**
- `nest-library/src/modules/loan/domain/loan.entity.ts`
- `nest-library/src/modules/loan/infrastructure/insert-loan.repo-result.ts`
- `nest-library/src/modules/loan/infrastructure/find-active-loan-by-book-id.repo-result.ts`
- `nest-library/src/modules/loan/infrastructure/loan.repository.ts`
- `nest-library/src/modules/loan/application/create-loan.service.ts`
- `nest-library/src/modules/loan/http/create-loan.mapper.ts`
- `nest-library/src/modules/loan/http/loan.controller.ts`
- `nest-library/src/modules/loan/loan.module.ts` (outside kinds)

**`test/` (outside kinds):**
- `nest-library/test/smoke.ts`

**Auxiliary files:**
- `nest-library/package.json`
- `nest-library/package-lock.json`
- `nest-library/tsconfig.json`
- `nest-library/.gitignore`
- `nest-library/README.md` (this document)

25 `.ts` files: by kind — `entity` 2, `repo-result` 4, `repository` 2, `service` 3, `mapper` 3, `controller` 2 (16 kind files); the remaining 9 are outside kinds (modules, bootstrap, shared layer, run).

## Conventions

Each convention is about what the file **has**, not about what it lacks.

- A file of kind `entity` contains exactly one exported entity interface and no imports.
- A file of kind `repo-result` contains exactly one exported type alias with the suffix `Result` and exactly one import — `import type` of the entity from its file.
- A file of kind `repository` declares neither an interface nor a type alias in the header; the storage is `private readonly items = new Map<string, {Entity}>()`; every method is async; the return type of a method comes from its own `repo-result` file.
- A file of kind `service` declares only interfaces in the header: the command (suffix `Command`), the result DTO (suffix `Dto`) and non-exported step contexts (suffix `Ctx`, some extending the previous one via `extends`); the class has exactly one public method `execute`, whose body is a single chain `Pipeline.start<Ctx>().step(...)....run({ cmd })`; each step is a private async method returning `ok(...)` or `err(...)`.
- A file of kind `mapper` contains one exported request interface (suffix `Request`) and one exported function `to{Action}{Entity}Command` that turns the request into a command; the only import is `import type` of this command.
- A file of kind `controller` contains in the header only exported response interfaces (suffix `Response`); each public route method has one private response mapper; the body of a route method is exactly two expressions: the call to the service `execute` through the request mapper, and returning the private response mapper through `unwrap`.
- An error is a value: the only place in the whole project where a result is turned into an exception is the `unwrap` function in `src/shared/app-result.ts`, called at the HTTP boundary in the controller.
- No file `nest-library/**/*.ts` has comments; all explanations are in this README.

Example of a `Pipeline` chain in a service (`create-loan.service.ts`):
```ts
async execute(cmd: CreateLoanCommand): AppResult<CreatedLoanDto> {
  return Pipeline.start<CreateLoanCtx>()
    .step((ctx) => this.resolveBook(ctx))
    .step((ctx) => this.ensureBookAvailable(ctx))
    .step((ctx) => this.insertLoan(ctx))
    .step((ctx) => this.toDto(ctx))
    .run({ cmd });
}
```

Body of a route method in the controller (`loan.controller.ts`):
```ts
@Post()
async create(@Body() req: CreateLoanRequest): Promise<CreateLoanResponse> {
  const result = await this.createLoan.execute(toCreateLoanCommand(req));
  return this.toCreateLoanResponse(unwrap(result));
}
```

## What the project does not have and why

These are not omissions — they are deferred until the human approves the golden project (the next phase deals with specs and the corpus, not with this list):

- returning a book (`returnedAt`) — the `loan` module shows only the loan;
- a `member` module — the member is represented by a `memberId` string in the command, without a separate entity;
- request validation (`class-validator` or similar) — it would change the kinds table, which the human is approving right now;
- e2e tests on a framework (vitest etc.) — `test/smoke.ts` is a plain script without a framework, deliberately;
- specs for the golden kinds and a corpus of files with seeded violations — the subject of the next phase, after approval.
