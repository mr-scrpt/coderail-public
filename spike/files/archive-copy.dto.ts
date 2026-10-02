import { IsString } from "class-validator";

export class ArchiveCopyDto {
  @IsString()
  reason!: string;
}
