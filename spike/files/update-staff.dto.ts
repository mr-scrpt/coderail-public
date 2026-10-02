import { IsString } from "class-validator";

export class UpdateStaff {
  @IsString()
  role!: string;
}
