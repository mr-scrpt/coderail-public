import "reflect-metadata";
import { beforeEach, expect, it } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";
import { AppErrors, err, ok } from "@packages/core";
import type { OperationKeys, Transaction } from "@packages/core";
import { CreateBookCommandHandler } from "@apps/library/modules/book/application/commands/create-book.command-handler";
import type { BookRepository } from "@apps/library/modules/book/application/ports/book.repository";
import type { BookEventRepository } from "@apps/library/modules/book/application/ports/book-event.repository";

const BOOK_ID = "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01";
const OPERATION_KEY = "9a7c2e4b-3d1f-4a6e-8b5c-1e2d3f4a5b6c";

let transaction: MockProxy<Transaction>;
let operationKeys: MockProxy<OperationKeys>;
let bookRepository: MockProxy<BookRepository>;
let bookEventRepository: MockProxy<BookEventRepository>;
let handler: CreateBookCommandHandler;

beforeEach(() => {
  transaction = mock<Transaction>();
  transaction.write.mockImplementation((work) => work());
  transaction.read.mockImplementation((work) => work());
  operationKeys = mock<OperationKeys>();
  operationKeys.claim.mockResolvedValue(ok({ kind: "claimed" }));
  operationKeys.complete.mockResolvedValue(ok(undefined));
  bookRepository = mock<BookRepository>();
  bookRepository.add.mockImplementation(async (book) => ok(book));
  bookEventRepository = mock<BookEventRepository>();
  bookEventRepository.add.mockImplementation(async (bookEvent) => ok(bookEvent));
  handler = new CreateBookCommandHandler(transaction, operationKeys, bookRepository, bookEventRepository);
});

it("create book writes the normalized book and its CREATED event in one transaction", async () => {
  const created = await handler.execute({ id: ` ${BOOK_ID.toUpperCase()} `, title: "  Dune ", author: " Frank Herbert", operationKey: OPERATION_KEY });

  expect(created).toEqual({ ok: true, value: { id: BOOK_ID, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" } });
  expect(transaction.write).toHaveBeenCalledTimes(1);
  expect(transaction.read).not.toHaveBeenCalled();
  expect(bookRepository.add).toHaveBeenCalledWith({ id: BOOK_ID, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" });
  expect(bookEventRepository.add).toHaveBeenCalledWith(expect.objectContaining({ bookId: BOOK_ID, kind: "CREATED" }));
  expect(operationKeys.complete).toHaveBeenCalledWith(
    expect.objectContaining({ operation: "create-book", key: OPERATION_KEY }),
    { id: BOOK_ID, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" },
  );
});

it.each([
  ["id", { id: "not-a-uuid", title: "Dune", author: "Frank Herbert", operationKey: OPERATION_KEY }],
  ["title", { id: BOOK_ID, title: "   ", author: "Frank Herbert", operationKey: OPERATION_KEY }],
  ["author", { id: BOOK_ID, title: "Dune", author: "a".repeat(201), operationKey: OPERATION_KEY }],
])("create book with a bad %s refused before any write", async (field, command) => {
  const created = await handler.execute(command);

  expect(created).toEqual({
    ok: false,
    error: expect.objectContaining({
      code: "VALIDATION_FAILED",
      reason: "BOOK_INVALID",
      domain: "book",
      fieldViolations: [expect.objectContaining({ field })],
    }),
  });
  expect(transaction.write).not.toHaveBeenCalled();
  expect(transaction.read).not.toHaveBeenCalled();
  expect(bookRepository.add).not.toHaveBeenCalled();
  expect(bookEventRepository.add).not.toHaveBeenCalled();
});

it("create book refused by the repository keeps the refusal and writes no event", async () => {
  const refusal = AppErrors.alreadyExists(`book ${BOOK_ID} already exists`, { reason: "BOOK_ALREADY_EXISTS", domain: "bookhub" });
  bookRepository.add.mockResolvedValue(err(refusal));

  const created = await handler.execute({ id: BOOK_ID, title: "Dune", author: "Frank Herbert", operationKey: OPERATION_KEY });

  expect(created).toEqual({ ok: false, error: refusal });
  expect(bookEventRepository.add).not.toHaveBeenCalled();
});

it("create book repeated with the same operation key returns the saved outcome without writing", async () => {
  const saved = { id: BOOK_ID, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" };
  operationKeys.claim.mockResolvedValue(ok({ kind: "replayed", outcome: saved }));

  const created = await handler.execute({ id: BOOK_ID, title: "Dune", author: "Frank Herbert", operationKey: OPERATION_KEY });

  expect(created).toEqual({ ok: true, value: saved });
  expect(transaction.write).toHaveBeenCalledTimes(1);
  expect(bookRepository.add).not.toHaveBeenCalled();
  expect(bookEventRepository.add).not.toHaveBeenCalled();
  expect(operationKeys.complete).not.toHaveBeenCalled();
});
