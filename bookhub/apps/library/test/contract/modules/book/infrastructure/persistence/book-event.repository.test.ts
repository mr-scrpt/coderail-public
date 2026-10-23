import { expect, it } from "vitest";
import type { Page, Result, SortDirection } from "@project/core";
import type { BookEventView } from "../../../../../../src/modules/book/application/queries/book-event.view";
import type { ListBookEventsQuery } from "../../../../../../src/modules/book/application/queries/list-book-events.query";
import { createPersistence } from "../../../../support/persistence-variant";

const BOOK_ID = "5f3c1f0e-7a52-4d0c-9b8e-2f6d4c1a9e01";
const OCCURRED_AT = "2026-10-20T10:00:00.000Z";

function firstPage(direction: SortDirection): ListBookEventsQuery {
  return { bookId: BOOK_ID, sort: { key: "occurredAt", direction }, page: { pageSize: 10, pageToken: "", skip: 0 } };
}

function kindsOf(listed: Result<Page<BookEventView>>): string[] {
  return listed.ok ? listed.value.items.map((item) => item.kind) : [listed.error.reason];
}

it("book events in one millisecond reversed by sortDir desc", async () => {
  const { bookEventRepository, bookEventQueries } = createPersistence();
  await bookEventRepository.add({ id: "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e01", bookId: BOOK_ID, kind: "CREATED", occurredAt: OCCURRED_AT });
  await bookEventRepository.add({ id: "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e02", bookId: BOOK_ID, kind: "WITHDRAWN", occurredAt: OCCURRED_AT });

  expect(kindsOf(await bookEventQueries.listBookEvents(firstPage("desc")))).toEqual(["WITHDRAWN", "CREATED"]);
  expect(kindsOf(await bookEventQueries.listBookEvents(firstPage("asc")))).toEqual(["CREATED", "WITHDRAWN"]);
});
