import { IsString } from "class-validator";

export class UpdateBadgeDto {
  @IsString()
  label!: string;

  level!: number;

  @IsString()
  color!: string;
}
