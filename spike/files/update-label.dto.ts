import { IsString } from "class-validator";

export class UpdateLabelDto {
  @IsString()
  text!: string;

  get displayText(): string {
    return this.text.toUpperCase();
  }
}
