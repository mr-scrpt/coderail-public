import { createParamDecorator } from "@nestjs/common";
import type { ExecutionContext } from "@nestjs/common";
import { IsNotEmpty, IsUUID } from "class-validator";
import type { Request } from "express";

export const OPERATION_KEY_HEADER = "Idempotency-Key";

// The same order as @IsString() @IsNotEmpty() on body fields: no header gives FIELD_REQUIRED, a non-UUID gives INVALID_UUID;
// the violation carries the header name from the client dictionary (D113, decision 4).
export class OperationKeyHeader {
  @IsUUID()
  @IsNotEmpty()
  "Idempotency-Key"!: string;
}

// Nest does not run @Headers() through pipes, but the global ValidationPipe does check a custom parameter decorator
// with validateCustomDecorators, by the same path and with the same error factory as the body (D115).
export const OperationKey = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Record<string, unknown> => ({
    [OPERATION_KEY_HEADER]: ctx.switchToHttp().getRequest<Request>().headers["idempotency-key"],
  }),
);
