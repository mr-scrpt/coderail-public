import { IsString } from "class-validator";

export interface Stamp {
  @IsString()
  code: string;
  issuedAt: Date;
  weight: number;
}
