import { IsString, IsNumber } from "class-validator";

export class UpdateLedgerDto {
  @IsString()
  title!: string;

  // Current balance in minor currency units.
  @IsNumber()
  balance!: number;
}
