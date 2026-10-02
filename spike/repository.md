---
kind: repository
code: REP
paths: ["*.repository.ts"]
status: draft
version: 1
max-lines: 150
comments: false
---
# repository — a class that stores its module's entities in memory and returns them, deciding nothing about the domain

## Members
Everything the file may contain; anything else is a violation [REP-FM]:
- imports
- one class `{Entity}Repository`, decorated with `@Injectable()`

## Decisions
| When… | Use… | Rule |
|---|---|---|
| nothing is found | `undefined` | REP-D1 |

## Rules

### REP-1 · class: exactly one exported class named `{Entity}Repository` is preceded by an `@Injectable()` decorator and declares `private readonly items = new Map<string, {Entity}>()`
DO
```ts
@Injectable()
export class BookRepository {
  private readonly items = new Map<string, Book>();
```
DON'T — the class stores entities in a field other than `items`, which breaks the single in-memory store the spec requires
```ts
export class BookRepository {
  private readonly books: Book[] = [];
```

### REP-2 · class: the class declares `findAll`, `findById`, `insert`, `update`, and `delete`
DON'T — the class is missing one of the five base methods, which leaves a gap the service has no other way to fill
```ts
export class BookRepository {
  async findAll() {}
  async insert(book: Book) {}
}
```

### REP-3 · each method: the method is declared async
DON'T — some method is declared without `async`, which forces every caller to special-case this one method
```ts
findById(id: string) {
  return this.items.get(id);
}
```

### REP-4 · file: every method returns data it just read from or wrote to `items`
DO
```ts
async findById(id: string) {
  return this.items.get(id);
}
```
DON'T — some method throws a domain error such as `NotFoundError`, which makes a storage lookup decide a business outcome that belongs to the service
```ts
async findById(id: string) {
  const book = this.items.get(id);
  if (!book) throw new NotFoundError('book');
  return book;
}
```

### REP-5 · file: every method reads or writes `items` directly, with no business rule checked first
DON'T — some method applies a business rule such as a size limit before touching `items`, which moves logic the service owns into storage
```ts
async insert(book: Book) {
  if (this.items.size >= 3) throw new ConflictError('limit reached');
  this.items.set(book.id, book);
  return book;
}
```

## Example
```ts
@Injectable()
export class BookRepository {
  private readonly items = new Map<string, Book>();

  async findAll(): Promise<Book[]> {
    return [...this.items.values()];
  }

  async findById(id: string): Promise<Book | undefined> {
    return this.items.get(id);
  }

  async insert(book: Book): Promise<Book> {
    this.items.set(book.id, book);
    return book;
  }

  async update(book: Book): Promise<Book> {
    this.items.set(book.id, book);
    return book;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}
```
