import type { Book } from "../../domain/book.entity";

export interface BookOutcome {
  id: string;
  title: string;
  author: string;
  status: Book["status"];
}
