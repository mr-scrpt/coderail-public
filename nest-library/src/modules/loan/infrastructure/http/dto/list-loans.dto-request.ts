import { Transform } from "class-transformer";
import { IsDefined, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { toCanonicalInteger } from "../../../../../shared/infrastructure/http/canonical-integer";
import { SORT_DIRECTIONS } from "../../../../../shared/kernel/sort-direction";
import type { SortDirection } from "../../../../../shared/kernel/sort-direction";
import { LOAN_SORT_KEYS } from "../../../application/constants/loan.constant-sort-keys";
import type { LoanSortKey } from "../../../application/constants/loan.constant-sort-keys";

export class ListLoansDtoRequest {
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

  @IsIn(LOAN_SORT_KEYS)
  @IsString()
  @IsNotEmpty()
  sortKey!: LoanSortKey;

  @IsIn(SORT_DIRECTIONS)
  @IsString()
  @IsNotEmpty()
  sortDir!: SortDirection;

  @IsOptional()
  @IsString()
  bookId?: string;

  @IsOptional()
  @IsString()
  memberId?: string;
}
