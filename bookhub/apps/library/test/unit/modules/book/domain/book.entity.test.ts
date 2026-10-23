import { expect, it } from "vitest";
import { BookSchema } from "../../../../../src/modules/book/domain/book.entity";
import type { Book } from "../../../../../src/modules/book/domain/book.entity";
import { bookNormalizer } from "../../../../../src/modules/book/domain/book.normalizer";

const BOOK: Book = {
  id: "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01",
  title: "Dune",
  author: "Frank Herbert",
  status: "AVAILABLE",
};

it("book schema accepts a valid book", () => {
  expect(BookSchema.safeParse(BOOK).success).toBe(true);
});

it.each([
  ["title of 200 characters", { title: "t".repeat(200) }],
  ["author of 1 character", { author: "A" }],
  ["status WITHDRAWN", { status: "WITHDRAWN" }],
])("book schema accepts %s", (_name, patch) => {
  expect(BookSchema.safeParse({ ...BOOK, ...patch }).success).toBe(true);
});

it.each([
  ["id", { id: "not-a-uuid" }],
  ["id", { id: undefined }],
  ["title", { title: "" }],
  ["title", { title: "t".repeat(201) }],
  ["title", { title: 42 }],
  ["author", { author: "" }],
  ["author", { author: "a".repeat(201) }],
  ["status", { status: "LOST" }],
])("book schema refuses a bad %s: %j", (field, patch) => {
  const parsed = BookSchema.safeParse({ ...BOOK, ...patch });

  expect(parsed.success).toBe(false);
  expect(parsed.error?.issues[0]?.path).toEqual([field]);
});

it("book normalizer trims and lowercases the id", () => {
  expect(bookNormalizer.id("  5F3C1F0E-7A52-4D0C-9B8E-2F6D4C1A9E01 ")).toBe("5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01");
});

it("book normalizer trims title and author and keeps their case", () => {
  expect(bookNormalizer.title("  Dune ")).toBe("Dune");
  expect(bookNormalizer.author("\tFrank Herbert\n")).toBe("Frank Herbert");
});
