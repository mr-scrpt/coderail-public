---
kind: controller
code: CTL
paths: ["*.controller.ts"]
status: draft
version: 2
max-lines: 150
comments: false
---
# controller — a class that forwards exactly one call to its module's service and decides nothing on its own

## Members
Everything the file may contain; anything else is a violation [CTL-FM]:
- imports
- one class `{Entity}Controller`, decorated with `@Controller(...)`, with one or more methods

## Decisions
| When… | Use… | Rule |
|---|---|---|

## Rules

### CTL-1 · class: exactly one exported class named `{Entity}Controller` is preceded by a `@Controller(...)` decorator with any route string
DO
```ts
@Controller('books')
export class BookController {
```
DON'T — a second class steals the file's single classification; a missing decorator leaves the class unregistered
```ts
export class BookController {
```

### CTL-2 · class: the constructor accepts exactly one parameter, `private readonly {entityCamel}Service: {Entity}Service`
DO
```ts
constructor(private readonly bookService: BookService) {}
```
DON'T — an extra constructor parameter gives the controller a second source of logic
```ts
constructor(private readonly bookService: BookService, private readonly cache: CacheService) {}
```

### CTL-3 · each method: the method body makes exactly one call on `this.{entityCamel}Service`
DON'T — some method calls `this.{entityCamel}Service` more than once, which absorbs orchestration logic the service owns
```ts
async touch(id: string) {
  await this.bookService.findById(id);
  return prepareResult(await this.bookService.touch(id));
}
```

### CTL-4 · each method: the method returns `prepareResult(await this.{entityCamel}Service.x(...))`
DO
```ts
async create(dto: CreateBookDto) {
  return prepareResult(await this.bookService.create(dto));
}
```
DON'T — some method assembles the response shape by hand instead of returning `prepareResult(...)`, bypassing the single return contract
```ts
async create(dto: CreateBookDto) {
  const book = await this.bookService.create(dto);
  return { data: book };
}
```

### CTL-5 · each method: the method body is exactly one `return` statement
DON'T — a condition or local computation before the return absorbs service logic
```ts
async findOne(id: string) {
  if (!id) return prepareResult(null);
  return prepareResult(await this.bookService.findById(id));
}
```

### CTL-6 · each method: a service error propagates out of the method to the global filter
DON'T — a catch swallows the domain error the global filter translates
```ts
async remove(id: string) {
  try {
    return prepareResult(await this.bookService.remove(id));
  } catch {
    return prepareResult(null);
  }
}
```

## Example
```ts
@Controller('books')
export class BookController {
  constructor(private readonly bookService: BookService) {}

  async findAll() {
    return prepareResult(await this.bookService.findAll());
  }

  async findOne(id: string) {
    return prepareResult(await this.bookService.findById(id));
  }

  async create(dto: CreateBookDto) {
    return prepareResult(await this.bookService.create(dto));
  }

  async remove(id: string) {
    return prepareResult(await this.bookService.remove(id));
  }
}
```
