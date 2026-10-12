import type { GetBookCommand } from "../application/get-book.service";

export interface GetBookRequest {
  id: string;
}

export function toGetBookCommand(req: GetBookRequest): GetBookCommand {
  return { bookId: req.id };
}
