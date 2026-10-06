import type { GetBookCommand } from "./get-book.service";

export interface GetBookRequest {
  id: string;
}

export function toGetBookCommand(req: GetBookRequest): GetBookCommand {
  return { bookId: req.id };
}
