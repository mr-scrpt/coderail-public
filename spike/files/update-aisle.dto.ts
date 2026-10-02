import { IsString, IsNumber } from "class-validator";

export class UpdateAisleDto {
  @IsString()
  code!: string;

  @IsNumber()
  length: number = 0;
}
