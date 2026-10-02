import { IsString } from "class-validator";

export class CreateCounterDto {
  @IsString()
  label!: string;

  @IsString()
  note?: string;
}
