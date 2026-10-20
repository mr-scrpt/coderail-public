import { IsNotEmpty, IsString } from "class-validator";

export class WithdrawBookPathDtoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;
}

export class WithdrawBookDtoRequest {}
