import { IsNotEmpty, IsString } from "class-validator";

export class CreateLoanDtoRequest {
  @IsString()
  @IsNotEmpty()
  bookId!: string;

  @IsString()
  @IsNotEmpty()
  memberId!: string;
}
