import { normalizeText, normalizeUuid } from "../../../shared/kernel/text-normalization";

export const bookNormalizer = {
  id: normalizeUuid,
  title: normalizeText,
  author: normalizeText,
};
