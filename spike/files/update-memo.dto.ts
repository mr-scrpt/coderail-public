import { IsString } from "class-validator";

export class UpdateMemoDto {
  @IsString()
  body!: string; // free-form memo text

  @IsString()
  author!: string;
}
