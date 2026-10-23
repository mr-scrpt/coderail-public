import { normalizeText, normalizeUuid } from "@project/core";

export const bookNormalizer = {
  id: normalizeUuid,
  title: normalizeText,
  author: normalizeText,
};
