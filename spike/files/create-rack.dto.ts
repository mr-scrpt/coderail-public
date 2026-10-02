import { IsString, IsNumber } from "class-validator";

export class CreateRackDto {
  @IsString()
  branchId!: string;

  @IsNumber()
  capacity: number | undefined;
}
