import { normalizeText, normalizeUuid } from "@project/core";

export const loanNormalizer = {
  id: normalizeUuid,
  bookId: normalizeUuid,
  memberId: normalizeText,
};
