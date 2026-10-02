import { IsString, IsOptional } from "class-validator";

export class UpdateMemberDto {
  @IsString()
  email!: string;

  @IsOptional()
  nickname?: string;
}
