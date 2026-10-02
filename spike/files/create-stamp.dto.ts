import { IsString } from "class-validator";

export class CreateStampDto {
  @IsString()
  code!: string;

  @IsString()
  issuedBy!: string;

  isValid(): boolean {
    return this.code.length > 0;
  }
}
