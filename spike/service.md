---
kind: service
code: SVC
paths: ["*.service.ts"]
status: draft
version: 2
max-lines: 150
comments: false
---
# service — a class that holds its module's business rules, calling its own repository and other modules' services, and knowing nothing about transport

## Members
Everything the file may contain; anything else is a violation [SVC-FM]:
- imports
- one class `{Entity}Service`, decorated with `@Injectable()`
- one type `{Entity}Props`, declared as a type alias

## Decisions
| When… | Use… | Rule |
|---|---|---|

## Rules

### SVC-1 · class: exactly one exported class named `{Entity}Service` is preceded by an `@Injectable()` decorator
DO
```ts
@Injectable()
export class BookService {
```
DON'T — a second class steals the file's single classification; a missing decorator leaves the service unregistered for injection
```ts
export class BookService {
```

### SVC-2 · class: the constructor's first parameter is `private readonly {entityCamel}Repository: {Entity}Repository`; every further parameter, if any, is a service of another module
DO
```ts
constructor(private readonly bookRepository: BookRepository, private readonly authorService: AuthorService) {}
```
DON'T — the repository parameter comes after another parameter instead of first, which hides the file's one real storage dependency behind an arbitrary order
```ts
constructor(private readonly authorService: AuthorService, private readonly bookRepository: BookRepository) {}
```

### SVC-3 · each method: the method is declared async
DON'T — some method is declared without `async`, which breaks the one-shape contract the repository's async interface requires
```ts
findById(id: string) {
  return this.bookRepository.findById(id);
}
```

### SVC-4 · each method: the method returns an entity, an array of entities, or nothing
DON'T — some method returns a DTO, a plain object literal, or an HTTP-specific shape, which pushes a response concern into the service
```ts
async findById(id: string) {
  const book = await this.bookRepository.findById(id);
  return { data: book };
}
```

### SVC-5 · file: every throw in the file is `NotFoundError` or `ConflictError`
DO
```ts
async findById(id: string) {
  const book = await this.bookRepository.findById(id);
  if (!book) throw new NotFoundError('book');
  return book;
}
```
DON'T — some method's failure path throws `HttpException` or a framework-specific exception, which wires an HTTP concern into the service that only the global filter should decide
```ts
async findById(id: string) {
  const book = await this.bookRepository.findById(id);
  if (!book) throw new HttpException('not found', 404);
  return book;
}
```

### SVC-6 · class: every helper used by more than one statement is a private method of this class
DON'T — a top-level helper function hides service logic outside the class the spec describes
```ts
function normalizeTitle(title: string): string {
  return title.trim();
}

@Injectable()
export class BookService {
```

### SVC-7 · file: the file declares a type alias named `{Entity}Props`
DO
```ts
type BookProps = {
  title: string;
};

@Injectable()
export class BookService {
```
DON'T — the file has no `{Entity}Props` type, leaving the data shape the service's constructor-adjacent methods accept untraceable
```ts
@Injectable()
export class BookService {
```

## Example
```ts
type BookProps = {
  title: string;
};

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

  async create(data: BookProps): Promise<Book> {
    return this.bookRepository.insert(data);
  }

  async remove(id: string): Promise<void> {
    const book = await this.bookRepository.findById(id);
    if (!book) throw new NotFoundError('book');
    await this.bookRepository.delete(id);
  }
}
```
