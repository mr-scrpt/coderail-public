import { IsString, IsNumber, IsBoolean } from "class-validator";

export class UpdateBookDto {
  @IsString()
  title!: string;

  @IsNumber()
  pageCount!: number;

  @IsBoolean()
  isAvailable!: boolean;

  @IsString()
  summary!: string;
}
