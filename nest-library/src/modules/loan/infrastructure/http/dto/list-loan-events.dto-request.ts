import { Transform } from "class-transformer";
import { IsDefined, IsIn, IsInt, IsNotEmpty, IsString, Min } from "class-validator";
import { toCanonicalInteger } from "../../../../../shared/infrastructure/http/canonical-integer";
import { SORT_DIRECTIONS } from "../../../../../shared/kernel/sort-direction";
import type { SortDirection } from "../../../../../shared/kernel/sort-direction";
import { LOAN_EVENT_SORT_KEYS } from "../../../application/constants/loan-event.constant-sort-keys";
import type { LoanEventSortKey } from "../../../application/constants/loan-event.constant-sort-keys";

export class ListLoanEventsPathDtoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;
}

export class ListLoanEventsDtoRequest {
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

  @IsIn(LOAN_EVENT_SORT_KEYS)
  @IsString()
  @IsNotEmpty()
  sortKey!: LoanEventSortKey;

  @IsIn(SORT_DIRECTIONS)
  @IsString()
  @IsNotEmpty()
  sortDir!: SortDirection;
}
