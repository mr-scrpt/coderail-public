import { Type } from "class-transformer";
import { IsDefined, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { SORT_DIRECTIONS } from "../../../../shared/kernel/sort-direction";
import type { SortDirection } from "../../../../shared/kernel/sort-direction";
import { BOOK_SORT_KEYS } from "../../application/book-sort-key.constant-sort-keys";
import type { BookSortKey } from "../../application/book-sort-key.constant-sort-keys";

export class ListBooksDtoRequest {
  @Type(() => Number)
  @Min(0)
  @IsInt()
  @IsDefined()
  pageSize!: number;

  @IsString()
  @IsDefined()
  pageToken!: string;

  @Type(() => Number)
  @Min(0)
  @IsInt()
  @IsDefined()
  skip!: number;

  @IsIn(BOOK_SORT_KEYS)
  @IsString()
  @IsNotEmpty()
  sortKey!: BookSortKey;

  @IsIn(SORT_DIRECTIONS)
  @IsString()
  @IsNotEmpty()
  sortDir!: SortDirection;

  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
