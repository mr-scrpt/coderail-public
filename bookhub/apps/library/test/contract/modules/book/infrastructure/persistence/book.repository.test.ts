import { expect, it } from "vitest";
import type { Book } from "@apps/library/modules/book/domain/book.entity";
import { createPersistence } from "../../../../support/persistence-variant";

const BOOK_ID = "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01";

function book(title: string, author: string): Book {
  return { id: BOOK_ID, title, author, status: "AVAILABLE" };
}

it("book same id refused by the declared key", async () => {
  const { bookRepository } = await createPersistence();

  const first = await bookRepository.add(book("Dune", "Frank Herbert"));
  const same = await bookRepository.add(book("Ubik", "Philip K. Dick"));

  expect(first).toEqual({ ok: true, value: book("Dune", "Frank Herbert") });
  expect(same.ok).toBe(false);
  expect(same.ok ? undefined : same.error.reason).toBe("BOOK_ALREADY_EXISTS");
});

it("book withdraw of a withdrawn book refused by the guard", async () => {
  const { bookRepository } = await createPersistence();
  await bookRepository.add(book("Dune", "Frank Herbert"));

  const withdrawn = await bookRepository.markWithdrawn(BOOK_ID);
  const again = await bookRepository.markWithdrawn(BOOK_ID);

  expect(withdrawn.ok ? withdrawn.value.status : withdrawn.error.reason).toBe("WITHDRAWN");
  expect(again.ok).toBe(false);
  expect(again.ok ? undefined : again.error.reason).toBe("BOOK_ALREADY_WITHDRAWN");
});
