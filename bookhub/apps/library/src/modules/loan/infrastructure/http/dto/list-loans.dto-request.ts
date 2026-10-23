import { Transform } from "class-transformer";
import { IsDefined, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { toCanonicalInteger } from "@packages/transport-http";
import { SORT_DIRECTIONS } from "@packages/core";
import type { SortDirection } from "@packages/core";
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
