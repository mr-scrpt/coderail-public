import { IsNotEmpty, IsString } from "class-validator";

export class ReturnLoanPathDtoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;
}

export class ReturnLoanDtoRequest {}
