import { Transform } from "class-transformer";
import { IsDefined, IsIn, IsInt, IsNotEmpty, IsString, Min } from "class-validator";
import { toCanonicalInteger } from "@packages/transport-http";
import { SORT_DIRECTIONS } from "@packages/core";
import type { SortDirection } from "@packages/core";
import { BOOK_EVENT_SORT_KEYS } from "../../../application/constants/book-event.constant-sort-keys";
import type { BookEventSortKey } from "../../../application/constants/book-event.constant-sort-keys";

export class ListBookEventsPathDtoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;
}

export class ListBookEventsDtoRequest {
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

  @IsIn(BOOK_EVENT_SORT_KEYS)
  @IsString()
  @IsNotEmpty()
  sortKey!: BookEventSortKey;

  @IsIn(SORT_DIRECTIONS)
  @IsString()
  @IsNotEmpty()
  sortDir!: SortDirection;
}
