import { IsNotEmpty, IsString } from "class-validator";

export class CreateBookDtoRequest {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  author!: string;
}
