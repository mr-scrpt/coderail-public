import { IsBoolean } from "class-validator";

export interface Scanner {
  id: string;
  model: string;
  @IsBoolean()
  isActive: boolean;
}
