import { createParamDecorator } from "@nestjs/common";
import type { ExecutionContext } from "@nestjs/common";
import { IsNotEmpty, IsUUID } from "class-validator";
import type { Request } from "express";

export const OPERATION_KEY_HEADER = "Idempotency-Key";

export class OperationKeyHeader {
  @IsUUID()
  @IsNotEmpty()
  "Idempotency-Key"!: string;
}

export const OperationKey = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Record<string, unknown> => ({
    [OPERATION_KEY_HEADER]: ctx.switchToHttp().getRequest<Request>().headers["idempotency-key"],
  }),
);
