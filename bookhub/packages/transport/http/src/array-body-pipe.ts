import { BadRequestException } from "@nestjs/common";
import type { ArgumentMetadata, PipeTransform } from "@nestjs/common";

// A top-level array is a wrong body shape for every @Body: refused at the edge as 400 MALFORMED_REQUEST,
// like broken JSON (docs/wire-contract.md §5, §9; WR-04, D080).
export class ArrayBodyPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (metadata.type === "body" && Array.isArray(value)) {
      throw new BadRequestException();
    }
    return value;
  }
}
