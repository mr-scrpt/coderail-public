import { IsString, IsOptional, IsNumber } from "class-validator";

export class UpdateCrateDto {
  @IsOptional()
  label?: string;

  @IsNumber()
  capacity?: number;
}
