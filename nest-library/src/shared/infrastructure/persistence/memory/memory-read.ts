import { AppErrors } from "../../../kernel/app-error";
import { err, ok } from "../../../kernel/app-result";
import type { Err, Result } from "../../../kernel/app-result";
import { APP_ERROR_DOMAIN, ERROR_REASONS } from "../../../kernel/error-reasons";
import { FIELD_REASONS } from "../../../kernel/field-reasons";
import type { FieldReason } from "../../../kernel/field-reasons";
import type { Page, PageRequest } from "../../../kernel/page";
import { decodeOffsetToken, encodeOffsetToken } from "../../pagination/page-token";
import { PAGINATION } from "../../pagination/pagination-bounds";

function refusePage(field: string, reason: FieldReason, message: string): Err {
  return err(
    AppErrors.validationFailed(message, {
      reason: ERROR_REASONS.PAGE_REQUEST_INVALID,
      domain: APP_ERROR_DOMAIN,
      fieldViolations: [{ field, reason, message }],
    }),
  );
}

export function readOffsetPage<R, T>(
  sorted: readonly R[],
  page: PageRequest,
  project: (record: R) => T,
): Result<Page<T>> {
  const limit = PAGINATION.maxPageSize;
  if (!Number.isInteger(page.pageSize) || page.pageSize < 1 || page.pageSize > limit) {
    return refusePage("pageSize", FIELD_REASONS.PAGE_SIZE_OUT_OF_BOUNDS, `pageSize must be an integer from 1 to ${limit}`);
  }
  const base = decodeOffsetToken(page.pageToken);
  if (base === undefined) {
    return refusePage("pageToken", FIELD_REASONS.PAGE_TOKEN_INVALID, "pageToken is not a token issued by this service");
  }
  if (!Number.isSafeInteger(page.skip) || page.skip < 0) {
    return refusePage("skip", FIELD_REASONS.VALUE_NOT_ALLOWED, "skip must be a non-negative integer");
  }
  const offset = base + page.skip;
  const next = offset + page.pageSize;
  return ok({
    items: sorted.slice(offset, next).map((record) => project(record)),
    nextPageToken: next < sorted.length ? encodeOffsetToken(next) : "",
    totalSize: sorted.length,
  });
}
