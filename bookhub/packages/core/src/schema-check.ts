import type { z } from "zod";
import { AppErrors } from "./app-error";
import type { AppErrorOrigin } from "./app-error";
import { err, ok } from "./app-result";
import type { Result } from "./app-result";
import { FIELD_REASONS } from "./field-reasons";
import type { FieldReason } from "./field-reasons";

const REASON_BY_ISSUE_CODE: Readonly<Record<string, FieldReason>> = {
  too_small: FIELD_REASONS.LENGTH_OUT_OF_RANGE,
  too_big: FIELD_REASONS.LENGTH_OUT_OF_RANGE,
  invalid_type: FIELD_REASONS.WRONG_TYPE,
  invalid_value: FIELD_REASONS.VALUE_NOT_ALLOWED,
  invalid_format: FIELD_REASONS.INVALID_FORMAT,
};

const ROOT_FIELD = "request";

export function checkSchema(schema: z.ZodType, input: unknown, origin: AppErrorOrigin): Result<void> {
  const parsed = schema.safeParse(input);
  if (parsed.success) {
    return ok(undefined);
  }
  const issue = parsed.error.issues[0];
  const reason =
    issue.code === "invalid_format" && issue.format === "uuid"
      ? FIELD_REASONS.INVALID_UUID
      : (REASON_BY_ISSUE_CODE[issue.code] ?? FIELD_REASONS.VALUE_NOT_ALLOWED);
  const field = issue.path.length === 0 ? ROOT_FIELD : issue.path.map(String).join(".");
  return err(
    AppErrors.validationFailed(issue.message, {
      reason: origin.reason,
      domain: origin.domain,
      fieldViolations: [{ field, reason, message: issue.message }],
    }),
  );
}
