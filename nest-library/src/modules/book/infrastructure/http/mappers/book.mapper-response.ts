import type { CreatedBookOutcome } from "../../../application/mutations/created-book.outcome";
import type { BookView } from "../../../application/queries/book.view";
import type { Page } from "../../../../../shared/kernel/page";
import type { BookDtoResponse, BookPageDtoResponse } from "../dto/book.dto-response";

export const bookMapperResponse = {
  toCreatedBookResponse(outcome: CreatedBookOutcome): BookDtoResponse {
    return { id: outcome.id, title: outcome.title, author: outcome.author };
  },
  toBookResponse(view: BookView): BookDtoResponse {
    return { id: view.id, title: view.title, author: view.author };
  },
  toBookPageResponse(page: Page<BookView>): BookPageDtoResponse {
    return {
      items: page.items.map((view) => ({ id: view.id, title: view.title, author: view.author })),
      nextPageToken: page.nextPageToken,
      totalSize: page.totalSize,
    };
  },
};
