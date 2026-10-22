import { normalizeText, normalizeUuid } from "@bookhub/core";

export const bookNormalizer = {
  id: normalizeUuid,
  title: normalizeText,
  author: normalizeText,
};
