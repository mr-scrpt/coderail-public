---
kind: dto
code: DTO
paths: ["*.dto.ts"]
status: draft
version: 1
max-lines: 150
comments: false
---
# dto — a class that describes the shape of one incoming request and validates it with decorators

## Members
Everything the file may contain; anything else is a violation [DTO-FM]:
- imports
- one class `{Action}{Entity}Dto` with decorated data fields only

## Decisions
| When… | Use… | Rule |
|---|---|---|
| a property is optional | `@IsOptional()` | DTO-D1 |

## Rules

### DTO-1 · file: exactly one exported class named `{Action}{Entity}Dto`
DON'T — the class is named differently from `{Action}{Entity}Dto`, which leaves the action this file is named for without its one declared shape
```ts
export class BookDto {
  title!: string;
}
```

### DTO-2 · each property: the property carries a class-validator decorator
DON'T — some property has no decorator, which reaches the service without ever being checked
```ts
export class CreateBookDto {
  title!: string;
}
```

### DTO-3 · class: the class declares only properties
DON'T — the class declares a method, which turns a data shape into logic the service should own instead
```ts
export class CreateBookDto {
  @IsString()
  title!: string;

  normalize(): void {
    this.title = this.title.trim();
  }
}
```

## Example
```ts
export class CreateBookDto {
  @IsString()
  title!: string;

  @IsOptional()
  subtitle?: string;
}
```
