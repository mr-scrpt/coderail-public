import { IsString, IsNumber } from "class-validator";

export class UpdateShelfDto {
  @IsString()
  code!: string;

  @IsNumber()
  capacity!: number;
}

export function describeShelfDto(dto: UpdateShelfDto): string {
  return dto.code + " (" + dto.capacity + ")";
}
