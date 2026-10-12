import type { CreatedBookOutcome } from "../../application/created-book.outcome";
import type { BookDtoResponse } from "./book.dto-response";

export const bookMapperResponse = {
  toCreatedBookResponse(outcome: CreatedBookOutcome): BookDtoResponse {
    return { id: outcome.id, title: outcome.title, author: outcome.author };
  },
};
