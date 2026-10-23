import { normalizeText, normalizeUuid } from "@packages/core";

export const bookNormalizer = {
  id: normalizeUuid,
  title: normalizeText,
  author: normalizeText,
};
