import type { Result } from "../../../../shared/kernel/app-result";
import { err, ok } from "../../../../shared/kernel/app-result";
import type { CreateBookCommand } from "../../application/create-book.command";
import type { CreateBookDtoRequest } from "./create-book.dto-request";
import type { GetBookCriteria } from "../../application/get-book.criteria";
import type { GetBookDtoRequest } from "./get-book.dto-request";
import type { ListBooksCriteria } from "../../application/list-books.criteria";
import type { ListBooksDtoRequest } from "./list-books.dto-request";
import type { BookSortKey } from "../../application/book-sort-key.constant-sort-keys";
import { BOOK_SORT_KEYS } from "../../application/book-sort-key.constant-sort-keys";
import { LIST_BOOKS } from "../../application/list-books.constant-tuning";

export const bookMapperRequest = {
  toCreateBookCommand(dto: CreateBookDtoRequest): CreateBookCommand {
    return { title: dto.title, author: dto.author };
  },
  toGetBookCriteria(dto: GetBookDtoRequest): GetBookCriteria {
    return { bookId: dto.id };
  },
  toListBooksCriteria(dto: ListBooksDtoRequest): Result<ListBooksCriteria> {
    const toText = (value: string | undefined, field: string): Result<string | undefined> => {
      if (value === undefined || value.length === 0) {
        return ok(undefined);
      }
      if (value.length > LIST_BOOKS.maxTextLength) {
        return err("bad-request", `${field} is longer than the allowed maximum`);
      }
      return ok(value);
    };

    const author = toText(dto.author, "author");
    if (!author.ok) {
      return author;
    }

    const search = toText(dto.search, "search");
    if (!search.ok) {
      return search;
    }

    let sortKey: BookSortKey;
    if (dto.sort === undefined) {
      sortKey = BOOK_SORT_KEYS[0];
    } else if ((BOOK_SORT_KEYS as readonly string[]).includes(dto.sort)) {
      sortKey = dto.sort as BookSortKey;
    } else {
      return err("bad-request", "sort is not one of the allowed keys");
    }

    let direction: "asc" | "desc";
    if (dto.direction === undefined) {
      direction = "asc";
    } else if (dto.direction === "asc" || dto.direction === "desc") {
      direction = dto.direction;
    } else {
      return err("bad-request", "direction must be asc or desc");
    }

    const offset = dto.offset === undefined ? 0 : Number(dto.offset);
    if (!Number.isInteger(offset) || offset < 0) {
      return err("bad-request", "offset must be a non-negative integer");
    }

    const size = dto.size === undefined ? LIST_BOOKS.defaultPageSize : Number(dto.size);
    if (!Number.isInteger(size) || size < 1 || size > LIST_BOOKS.maxPageSize) {
      return err("bad-request", "size must be between 1 and the allowed maximum");
    }

    return ok({
      author: author.value,
      search: search.value,
      sort: { key: sortKey, direction },
      page: { offset, size },
    });
  },
};
