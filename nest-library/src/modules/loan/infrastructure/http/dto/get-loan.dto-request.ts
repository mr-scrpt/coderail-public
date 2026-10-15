import { IsNotEmpty, IsString } from "class-validator";

export class GetLoanDtoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;
}
