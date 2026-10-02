import { IsString } from "class-validator";

export interface Label {
  id: string;
  @IsString()
  text: string;
  color: string;
}
