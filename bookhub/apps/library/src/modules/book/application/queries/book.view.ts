import type { Book } from "../../domain/book.entity";

export interface BookView {
  id: string;
  title: string;
  author: string;
  status: Book["status"];
}
