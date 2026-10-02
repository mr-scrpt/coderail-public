import { IsString, IsNumber } from "class-validator";

export interface Printer {
  id: string;
  @IsString()
  model: string;
  @IsNumber()
  pagesPrinted: number;
}
