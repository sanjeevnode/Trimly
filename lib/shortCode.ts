export const CODE_PATTERN = /^[A-Za-z0-9_-]{3,30}$/;

export const CUSTOM_CODE_MIN = 3;
export const CUSTOM_CODE_MAX = 30;

const RESERVED = new Set([
  "api",
  "contact",
  "dashboard",
  "hairline",
  "login",
  "logout",
  "not-found",
  "profile",
  "register",
  "settings",
  "_next",
]);

export function isCodeShape(code: string): boolean {
  return CODE_PATTERN.test(code);
}

export function customCodeError(raw: string): string | null {
  const code = raw.trim();
  if (code.length < CUSTOM_CODE_MIN) {
    return `Use at least ${CUSTOM_CODE_MIN} characters`;
  }
  if (code.length > CUSTOM_CODE_MAX) {
    return `Use at most ${CUSTOM_CODE_MAX} characters`;
  }
  if (!CODE_PATTERN.test(code)) {
    return "Use letters, numbers, hyphens and underscores only";
  }
  if (RESERVED.has(code.toLowerCase())) {
    return "That ending is a Trimly page, pick another";
  }
  return null;
}

export function normalizeDestination(raw: string): string | null {
  const input = raw.trim();
  if (!input || /\s/.test(input)) return null;
  let withScheme = input;
  if (!/^https?:\/\//i.test(input)) {
    // "mailto:", "javascript:", "ftp://"…: another scheme, refused. "host:8080" is a port, not a scheme.
    if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(input)) return null;
    withScheme = `https://${input}`;
  }
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  const host = parsed.hostname;
  if (!host || (!host.includes(".") && host !== "localhost")) return null;
  return parsed.toString();
}
