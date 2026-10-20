import type { BookOutcome } from "../../../application/commands/book.outcome";
import type { BookView } from "../../../application/queries/book.view";
import type { BookEventView } from "../../../application/queries/book-event.view";
import type { Page } from "../../../../../shared/kernel/page";
import type { BookDtoResponse, BookPageDtoResponse } from "../dto/book.dto-response";
import type { BookEventPageDtoResponse } from "../dto/book-event.dto-response";

export const bookMapperResponse = {
  toBookOutcomeResponse(outcome: BookOutcome): BookDtoResponse {
    return { id: outcome.id, title: outcome.title, author: outcome.author, status: outcome.status };
  },
  toBookResponse(view: BookView): BookDtoResponse {
    return { id: view.id, title: view.title, author: view.author, status: view.status };
  },
  toBookPageResponse(page: Page<BookView>): BookPageDtoResponse {
    return {
      items: page.items.map((view) => ({ id: view.id, title: view.title, author: view.author, status: view.status })),
      nextPageToken: page.nextPageToken,
      totalSize: page.totalSize,
    };
  },
  toBookEventPageResponse(page: Page<BookEventView>): BookEventPageDtoResponse {
    return {
      items: page.items.map((view) => ({ id: view.id, bookId: view.bookId, kind: view.kind, occurredAt: view.occurredAt })),
      nextPageToken: page.nextPageToken,
      totalSize: page.totalSize,
    };
  },
};
