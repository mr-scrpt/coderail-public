import { IsString, IsNumber } from "class-validator";

/*
 * Represents the data required to create an invoice.
 */
export class CreateInvoiceDto {
  @IsString()
  number!: string;

  @IsNumber()
  amount!: number;
}
