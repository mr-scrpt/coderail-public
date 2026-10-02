import { IsString } from "class-validator";

export class CreateBranchDto {
  @IsString()
  name!: string;

  @IsString()
  city!: string;
}

export type CreateBranchStatus = "pending" | "active";
