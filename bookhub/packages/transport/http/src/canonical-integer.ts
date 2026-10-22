import type { TransformFnParams } from "class-transformer";

const CANONICAL_INTEGER = /^(0|-?[1-9]\d*)$/;

export function toCanonicalInteger({ value }: TransformFnParams): unknown {
  return typeof value === "string" && CANONICAL_INTEGER.test(value) ? Number(value) : value;
}
