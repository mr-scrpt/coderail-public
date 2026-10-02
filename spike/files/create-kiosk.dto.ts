import { IsString } from "class-validator";

export class CreateKioskDto {
  @IsString()
  location!: string;

  status!: string;
}
