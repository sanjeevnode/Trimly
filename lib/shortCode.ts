/**
 * Rules for short-link endings and destinations, shared by the form (to answer
 * early) and the server (which decides). Pure: safe to import on both sides.
 */

/** Generated endings: six base-62 characters. Custom ones: 3 to 30 of these. */
export const CODE_PATTERN = /^[A-Za-z0-9_-]{3,30}$/;

export const CUSTOM_CODE_MIN = 3;
export const CUSTOM_CODE_MAX = 30;

/** Top-level routes of this app: an ending with one of these names would never redirect. */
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

/** True when the path segment could be a short-link ending at all. */
export function isCodeShape(code: string): boolean {
  return CODE_PATTERN.test(code);
}

/** Why a custom ending cannot be used, or null when it can. */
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

/**
 * The destination as it will be stored: trimmed, given https:// when it has no
 * scheme (as Trimly always did), and only http or https with a real host.
 * Returns null when it is not a web address.
 */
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
