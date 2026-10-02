import { IsString } from "class-validator";

export class UpdatePrinterDto {
  @IsString()
  model!: string;

  constructor() {
    this.model = "";
  }
}
