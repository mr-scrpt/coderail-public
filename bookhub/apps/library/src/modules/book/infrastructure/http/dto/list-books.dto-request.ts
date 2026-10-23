import { Transform } from "class-transformer";
import { IsDefined, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { toCanonicalInteger } from "@packages/transport-http";
import { SORT_DIRECTIONS } from "@packages/core";
import type { SortDirection } from "@packages/core";
import { BOOK_SORT_KEYS } from "../../../application/constants/book.constant-sort-keys";
import type { BookSortKey } from "../../../application/constants/book.constant-sort-keys";

export class ListBooksDtoRequest {
  @Transform(toCanonicalInteger)
  @Min(0)
  @IsInt()
  @IsNotEmpty()
  pageSize!: number;

  @IsString()
  @IsDefined()
  pageToken!: string;

  @Transform(toCanonicalInteger)
  @Min(0)
  @IsInt()
  @IsNotEmpty()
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
