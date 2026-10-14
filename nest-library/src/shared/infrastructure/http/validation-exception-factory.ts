import type { ValidationError } from "@nestjs/common";
import { AppErrors } from "../../kernel/app-error";
import { APP_ERROR_DOMAIN, ERROR_REASONS } from "../../kernel/error-reasons";
import { FIELD_REASONS } from "../../kernel/field-reasons";
import type { FieldReason } from "../../kernel/field-reasons";
import { AppErrorException } from "./app-error-exception";

export const CONSTRAINT_REASONS: Readonly<Record<string, FieldReason>> = {
  isDefined: FIELD_REASONS.FIELD_REQUIRED,
  isNotEmpty: FIELD_REASONS.FIELD_REQUIRED,
  isString: FIELD_REASONS.WRONG_TYPE,
  isInt: FIELD_REASONS.WRONG_TYPE,
  isBoolean: FIELD_REASONS.WRONG_TYPE,
  min: FIELD_REASONS.VALUE_NOT_ALLOWED,
  isIn: FIELD_REASONS.VALUE_NOT_ALLOWED,
  whitelistValidation: FIELD_REASONS.VALUE_NOT_ALLOWED,
};

interface FirstViolation {
  field: string;
  reason: FieldReason;
  message: string;
}

function firstViolation(error: ValidationError, parentPath: string): FirstViolation {
  const field = parentPath === "" ? error.property : `${parentPath}.${error.property}`;
  const constraints = error.constraints ?? {};
  const [key] = Object.keys(constraints);
  if (key !== undefined) {
    return {
      field,
      reason: CONSTRAINT_REASONS[key] ?? FIELD_REASONS.VALUE_NOT_ALLOWED,
      message: constraints[key],
    };
  }
  const [child] = error.children ?? [];
  if (child !== undefined) {
    return firstViolation(child, field);
  }
  return { field, reason: FIELD_REASONS.VALUE_NOT_ALLOWED, message: `${field} is not valid` };
}

export function validationExceptionFactory(errors: ValidationError[]): AppErrorException {
  const [first] = errors;
  const violation: FirstViolation =
    first === undefined
      ? { field: "", reason: FIELD_REASONS.VALUE_NOT_ALLOWED, message: "request is not valid" }
      : firstViolation(first, "");
  return new AppErrorException(
    AppErrors.validationFailed(violation.message, {
      reason: ERROR_REASONS.REQUEST_VALIDATION_FAILED,
      domain: APP_ERROR_DOMAIN,
      fieldViolations: [violation],
    }),
  );
}
