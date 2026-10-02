---
kind: entity
code: ENT
paths: ["*.entity.ts"]
status: draft
version: 1
max-lines: 150
comments: false
---
# entity — an interface that describes the shape of domain data and carries no behavior

## Members
Everything the file may contain; anything else is a violation [ENT-FM]:
- imports
- one interface `{Entity}` with data fields only

## Decisions
| When… | Use… | Rule |
|---|---|---|

## Rules

### ENT-1 · file: exactly one exported declaration, an interface named `{Entity}`
DON'T — the file declares a class instead of an interface, which gives the file more than the one shape it is allowed to carry
```ts
export class Book {
  title!: string;
}
```

### ENT-2 · interface: every member is a data field
DON'T — the interface declares a method, which turns a data shape into a contract with behavior
```ts
export interface Book {
  title: string;
  describe(): string;
}
```

### ENT-3 · interface: no member carries a decorator
DON'T — a decorator borrows a DTO's validation concern for a shape that is never validated directly
```ts
export interface Book {
  @IsString()
  title: string;
}
```

## Example
```ts
export interface Book {
  id: string;
  title: string;
  publishedAt: Date;
  subtitle?: string;
}
```
