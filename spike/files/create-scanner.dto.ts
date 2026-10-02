import { IsString, IsBoolean } from "class-validator";

export class CreateScannerDto {
  @IsString()
  model!: string;

  @IsBoolean()
  isActive!: boolean;

  static empty(): CreateScannerDto {
    return new CreateScannerDto();
  }
}
