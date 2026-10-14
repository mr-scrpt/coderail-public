export const PAGE_TOKEN_VERSION = 1;

export function encodeOffsetToken(offset: number): string {
  return Buffer.from(JSON.stringify({ v: PAGE_TOKEN_VERSION, offset }), "utf8").toString("base64url");
}

export function decodeOffsetToken(token: string): number | undefined {
  if (token === "") {
    return 0;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
  } catch {
    return undefined;
  }
  if (typeof parsed !== "object" || parsed === null) {
    return undefined;
  }
  const { v, offset } = parsed as { v?: unknown; offset?: unknown };
  if (v !== PAGE_TOKEN_VERSION) {
    return undefined;
  }
  if (typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < 0) {
    return undefined;
  }
  if (encodeOffsetToken(offset) !== token) {
    return undefined;
  }
  return offset;
}
