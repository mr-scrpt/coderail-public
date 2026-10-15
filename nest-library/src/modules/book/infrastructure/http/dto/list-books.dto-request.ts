import { Transform } from "class-transformer";
import type { TransformFnParams } from "class-transformer";
import { IsDefined, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { SORT_DIRECTIONS } from "../../../../../shared/kernel/sort-direction";
import type { SortDirection } from "../../../../../shared/kernel/sort-direction";
import { BOOK_SORT_KEYS } from "../../../application/constants/book.constant-sort-keys";
import type { BookSortKey } from "../../../application/constants/book.constant-sort-keys";

const CANONICAL_INTEGER = /^(0|-?[1-9]\d*)$/;

function toCanonicalInteger({ value }: TransformFnParams): unknown {
  return typeof value === "string" && CANONICAL_INTEGER.test(value) ? Number(value) : value;
}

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
