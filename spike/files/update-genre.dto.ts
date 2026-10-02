import { IsString } from "class-validator";

export enum GenreDtoKind {
  Fiction,
  NonFiction,
}

export class UpdateGenreDto {
  @IsString()
  label!: string;
}
