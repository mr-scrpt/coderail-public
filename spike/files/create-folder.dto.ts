import { IsString, IsBoolean } from "class-validator";

export class CreateFolderDto {
  @IsString()
  name!: string;

  @IsBoolean()
  archived?: boolean;
}
