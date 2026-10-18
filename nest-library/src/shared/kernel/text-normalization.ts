export function normalizeText(value: string): string {
  return value.trim();
}

export function normalizeUuid(value: string): string {
  return normalizeText(value).toLowerCase();
}
