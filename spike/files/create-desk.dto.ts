import { IsString, IsNumber } from "class-validator";

export class CreateDeskDto {
  @IsString()
  location!: string;

  @IsNumber()
  height!: number;

  toEntity(): { location: string; height: number } {
    return { location: this.location, height: this.height };
  }
}
