import { IsNotEmpty, IsString } from "class-validator";

export class RenewLoanPathDtoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;
}

export class RenewLoanDtoRequest {
  @IsString()
  @IsNotEmpty()
  currentDueAt!: string;
}
