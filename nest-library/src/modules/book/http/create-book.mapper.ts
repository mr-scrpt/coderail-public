import type { CreateBookCommand } from "../application/create-book.service";

export interface CreateBookRequest {
  title: string;
  author: string;
}

export function toCreateBookCommand(req: CreateBookRequest): CreateBookCommand {
  return { title: req.title, author: req.author };
}
