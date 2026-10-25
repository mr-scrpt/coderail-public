import type { ValidationError } from "@nestjs/common";
import { AppErrors, FIELD_REASONS } from "@packages/core";
import type { FieldReason } from "@packages/core";
import { AppErrorException } from "./app-error-exception";
import { HTTP_REASONS } from "./http-reasons";

export const CONSTRAINT_REASONS: Readonly<Record<string, FieldReason>> = {
  isDefined: FIELD_REASONS.FIELD_REQUIRED,
  isNotEmpty: FIELD_REASONS.FIELD_REQUIRED,
  isString: FIELD_REASONS.WRONG_TYPE,
  isInt: FIELD_REASONS.WRONG_TYPE,
  isBoolean: FIELD_REASONS.WRONG_TYPE,
  isUuid: FIELD_REASONS.INVALID_UUID,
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

export function createValidationExceptionFactory(errorDomain: string): (errors: ValidationError[]) => AppErrorException {
  return (errors) => {
    const [first] = errors;
    const violation: FirstViolation =
      first === undefined
        ? { field: "", reason: FIELD_REASONS.VALUE_NOT_ALLOWED, message: "request is not valid" }
        : firstViolation(first, "");
    return new AppErrorException(
      AppErrors.validationFailed(violation.message, {
        reason: HTTP_REASONS.REQUEST_VALIDATION_FAILED,
        domain: errorDomain,
        fieldViolations: [violation],
      }),
    );
  };
}
