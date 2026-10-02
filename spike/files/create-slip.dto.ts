import { IsString, IsNumber } from "class-validator";

export class CreateSlipDto {
  @IsString()
  reference!: string;

  weight!: number;

  @IsString()
  color!: string;

  length!: number;

  @IsNumber()
  quantity!: number;
}
