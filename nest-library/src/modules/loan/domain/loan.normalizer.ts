import { normalizeText, normalizeUuid } from "../../../shared/kernel/text-normalization";

export const loanNormalizer = {
  id: normalizeUuid,
  bookId: normalizeUuid,
  memberId: normalizeText,
};
