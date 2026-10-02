import { IsString, IsNumber, IsArray, IsDateString, IsIn, IsBoolean } from "class-validator";

export class CreateLoanDto {
  @IsString()
  bookId!: string;

  @IsString()
  memberId!: string;

  @IsDateString()
  dueAt!: string;

  @IsNumber()
  renewalsLeft!: number;

  @IsArray()
  tags!: string[];

  @IsIn(["active", "returned", "overdue"])
  @IsString()
  status!: string;

  @IsBoolean()
  isPriority!: boolean;
}
