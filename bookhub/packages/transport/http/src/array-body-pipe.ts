import { BadRequestException } from "@nestjs/common";
import type { ArgumentMetadata, PipeTransform } from "@nestjs/common";

export class ArrayBodyPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (metadata.type === "body" && Array.isArray(value)) {
      throw new BadRequestException();
    }
    return value;
  }
}
