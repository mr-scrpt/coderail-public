import { IsNumber, IsString } from "class-validator";

export const DEFAULT_FINE_CURRENCY = "USD";

export class CreateFineDto {
  @IsNumber()
  amount!: number;

  @IsString()
  reason!: string;
}
