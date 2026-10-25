import "reflect-metadata";
import { beforeEach, expect, it } from "vitest";
import { mock } from "vitest-mock-extended";
import type { MockProxy } from "vitest-mock-extended";
import { ok } from "@packages/core";
import type { OperationKeys, Transaction } from "@packages/core";
import { WithdrawBookCommandHandler } from "@apps/library/modules/book/application/commands/withdraw-book.command-handler";
import type { BookRepository } from "@apps/library/modules/book/application/ports/book.repository";
import type { BookEventRepository } from "@apps/library/modules/book/application/ports/book-event.repository";
import type { BookQueries } from "@apps/library/modules/book/application/ports/book.queries";
import type { BookView } from "@apps/library/modules/book/application/queries/book.view";

const BOOK_ID = "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01";
const OPERATION_KEY = "9a7c2e4b-3d1f-4a6e-8b5c-1e2d3f4a5b6c";
const AVAILABLE_BOOK: BookView = { id: BOOK_ID, title: "Dune", author: "Frank Herbert", status: "AVAILABLE" };

let bookQueries: MockProxy<BookQueries>;
let transaction: MockProxy<Transaction>;
let operationKeys: MockProxy<OperationKeys>;
let bookRepository: MockProxy<BookRepository>;
let bookEventRepository: MockProxy<BookEventRepository>;
let handler: WithdrawBookCommandHandler;

beforeEach(() => {
  bookQueries = mock<BookQueries>();
  bookQueries.getBook.mockResolvedValue(AVAILABLE_BOOK);
  transaction = mock<Transaction>();
  transaction.write.mockImplementation((work) => work());
  transaction.read.mockImplementation((work) => work());
  operationKeys = mock<OperationKeys>();
  operationKeys.claim.mockResolvedValue(ok({ kind: "claimed" }));
  operationKeys.complete.mockResolvedValue(ok(undefined));
  bookRepository = mock<BookRepository>();
  bookRepository.markWithdrawn.mockImplementation(async (id) => ok({ ...AVAILABLE_BOOK, id, status: "WITHDRAWN" }));
  bookEventRepository = mock<BookEventRepository>();
  bookEventRepository.add.mockImplementation(async (bookEvent) => ok(bookEvent));
  handler = new WithdrawBookCommandHandler(transaction, operationKeys, bookQueries, bookRepository, bookEventRepository);
});

function expectNoTransaction(): void {
  expect(transaction.write).not.toHaveBeenCalled();
  expect(transaction.read).not.toHaveBeenCalled();
  expect(bookRepository.markWithdrawn).not.toHaveBeenCalled();
  expect(bookEventRepository.add).not.toHaveBeenCalled();
}

function expectNoWrite(): void {
  expect(transaction.write).toHaveBeenCalledTimes(1);
  expect(transaction.read).not.toHaveBeenCalled();
  expect(bookRepository.markWithdrawn).not.toHaveBeenCalled();
  expect(bookEventRepository.add).not.toHaveBeenCalled();
}

it("withdraw book marks the available book withdrawn and writes its WITHDRAWN event", async () => {
  const withdrawn = await handler.execute({ id: ` ${BOOK_ID.toUpperCase()}`, operationKey: OPERATION_KEY });

  expect(withdrawn).toEqual({ ok: true, value: { ...AVAILABLE_BOOK, status: "WITHDRAWN" } });
  expect(bookQueries.getBook).toHaveBeenCalledWith({ id: BOOK_ID });
  expect(transaction.write).toHaveBeenCalledTimes(1);
  expect(transaction.read).not.toHaveBeenCalled();
  expect(bookRepository.markWithdrawn).toHaveBeenCalledWith(BOOK_ID);
  expect(bookEventRepository.add).toHaveBeenCalledWith(expect.objectContaining({ bookId: BOOK_ID, kind: "WITHDRAWN" }));
  expect(operationKeys.complete).toHaveBeenCalledWith(
    expect.objectContaining({ operation: "withdraw-book", key: OPERATION_KEY }),
    { ...AVAILABLE_BOOK, status: "WITHDRAWN" },
  );
});

it("withdraw book with a bad id refused before reading", async () => {
  const withdrawn = await handler.execute({ id: "not-a-uuid", operationKey: OPERATION_KEY });

  expect(withdrawn).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "VALIDATION_FAILED", reason: "BOOK_INVALID", domain: "book" }),
  });
  expect(bookQueries.getBook).not.toHaveBeenCalled();
  expectNoTransaction();
});

it("withdraw book of a missing book refused as not found", async () => {
  bookQueries.getBook.mockResolvedValue(undefined);

  const withdrawn = await handler.execute({ id: BOOK_ID, operationKey: OPERATION_KEY });

  expect(withdrawn).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "NOT_FOUND", reason: "BOOK_NOT_FOUND", domain: "book" }),
  });
  expectNoWrite();
});

it("withdraw book of a withdrawn book refused by the precondition", async () => {
  bookQueries.getBook.mockResolvedValue({ ...AVAILABLE_BOOK, status: "WITHDRAWN" });

  const withdrawn = await handler.execute({ id: BOOK_ID, operationKey: OPERATION_KEY });

  expect(withdrawn).toEqual({
    ok: false,
    error: expect.objectContaining({ code: "FAILED_PRECONDITION", reason: "BOOK_ALREADY_WITHDRAWN", domain: "book" }),
  });
  expectNoWrite();
});

it("withdraw book repeated with the same operation key returns the saved outcome without writing", async () => {
  const saved = { ...AVAILABLE_BOOK, status: "WITHDRAWN" };
  operationKeys.claim.mockResolvedValue(ok({ kind: "replayed", outcome: saved }));

  const withdrawn = await handler.execute({ id: BOOK_ID, operationKey: OPERATION_KEY });

  expect(withdrawn).toEqual({ ok: true, value: saved });
  expect(bookQueries.getBook).not.toHaveBeenCalled();
  expect(operationKeys.complete).not.toHaveBeenCalled();
  expectNoWrite();
});
