import { normalizeText, normalizeUuid } from "@bookhub/core";

export const loanNormalizer = {
  id: normalizeUuid,
  bookId: normalizeUuid,
  memberId: normalizeText,
};
