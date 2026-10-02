import { IsString } from "class-validator";

// Captures metadata for a newly registered binder.
export class CreateBinderDto {
  @IsString()
  label!: string;

  @IsString()
  color!: string;
}
