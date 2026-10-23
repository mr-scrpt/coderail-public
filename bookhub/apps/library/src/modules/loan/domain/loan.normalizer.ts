import { normalizeText, normalizeUuid } from "@packages/core";

export const loanNormalizer = {
  id: normalizeUuid,
  bookId: normalizeUuid,
  memberId: normalizeText,
};
