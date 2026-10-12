import type { CreatedBookOutcome } from "../../application/created-book.outcome";
import type { BookView } from "../../application/book.view";
import type { BookDtoResponse } from "./book.dto-response";

export const bookMapperResponse = {
  toCreatedBookResponse(outcome: CreatedBookOutcome): BookDtoResponse {
    return { id: outcome.id, title: outcome.title, author: outcome.author };
  },
  toBookResponse(view: BookView): BookDtoResponse {
    return { id: view.id, title: view.title, author: view.author };
  },
};
