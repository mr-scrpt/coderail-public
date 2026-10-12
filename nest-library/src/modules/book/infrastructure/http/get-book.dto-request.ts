import { IsNotEmpty, IsString } from "class-validator";

export class GetBookDtoRequest {
  @IsString()
  @IsNotEmpty()
  id!: string;
}
