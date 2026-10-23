import { AppErrors } from "./app-error";
import { err, ok } from "./app-result";
import type { Err, Result } from "./app-result";
import { ERROR_REASONS } from "./error-reasons";
import { FIELD_REASONS } from "./field-reasons";
import type { FieldReason } from "./field-reasons";
import type { PageRequest } from "./page";
import { PAGINATION } from "./pagination-bounds";

function refusePage(domain: string, field: string, reason: FieldReason, message: string): Err {
  return err(
    AppErrors.validationFailed(message, {
      reason: ERROR_REASONS.PAGE_REQUEST_INVALID,
      domain,
      fieldViolations: [{ field, reason, message }],
    }),
  );
}

export function checkPageRequest<C>(
  page: PageRequest,
  domain: string,
  decodeToken: (token: string) => C | undefined,
): Result<C> {
  const limit = PAGINATION.maxPageSize;
  if (!Number.isInteger(page.pageSize) || page.pageSize < 1 || page.pageSize > limit) {
    return refusePage(domain, "pageSize", FIELD_REASONS.PAGE_SIZE_OUT_OF_BOUNDS, `pageSize must be an integer from 1 to ${limit}`);
  }
  const cursor = decodeToken(page.pageToken);
  if (cursor === undefined) {
    return refusePage(domain, "pageToken", FIELD_REASONS.PAGE_TOKEN_INVALID, "pageToken is not a token issued by this service");
  }
  if (!Number.isSafeInteger(page.skip) || page.skip < 0) {
    return refusePage(domain, "skip", FIELD_REASONS.VALUE_NOT_ALLOWED, "skip must be a non-negative integer");
  }
  return ok(cursor);
}
