import { IsNotEmpty, IsString } from "class-validator";

export class CreateLoanDtoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsNotEmpty()
  bookId!: string;

  @IsString()
  @IsNotEmpty()
  memberId!: string;
}
