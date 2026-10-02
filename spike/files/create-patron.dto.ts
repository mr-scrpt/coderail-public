import { IsString } from "class-validator";

class CreatePatronDto {
  @IsString()
  cardNumber!: string;
}
