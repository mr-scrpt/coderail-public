/*
 * DTO for creating a new receipt record.
 */
import { IsString, IsNumber } from "class-validator";

export class CreateReceiptDto {
  @IsString()
  reference!: string;

  @IsNumber()
  total!: number;
}
