import { IsString, IsNumber } from "class-validator";

export class CreateAuthorDto {
  @IsString()
  fullName!: string;

  @IsString()
  bio!: string;

  @IsNumber()
  birthYear!: number;
}
