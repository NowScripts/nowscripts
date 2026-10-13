/**
 * Pure Google OAuth client-ID helpers.
 * Kept free of any other imports so configuration checks can run while env is parsed.
 */

/**
 * A Google OAuth *Web* client ID looks like
 * `123456789012-abcdefghijklmnop.apps.googleusercontent.com`.
 * API keys (`AIza…`) and service-account credentials must never be accepted here.
 */
const GOOGLE_CLIENT_ID_PATTERN = /^\d{6,}-[a-z0-9_-]+\.apps\.googleusercontent\.com$/i;

const PLACEHOLDER_CLIENT_IDS = new Set([
  "missing-client-id",
  "your-client-id",
  "your-google-client-id",
  "changeme",
  "placeholder",
  "undefined",
  "null",
]);

/** Returns the trimmed client ID, or null when the value is absent or unusable. */
export function normalizeGoogleClientId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;

  const value = raw.trim();
  if (!value || PLACEHOLDER_CLIENT_IDS.has(value.toLowerCase())) return null;

  return GOOGLE_CLIENT_ID_PATTERN.test(value) ? value : null;
}

export function isGoogleClientIdConfigured(raw: unknown): boolean {
  return normalizeGoogleClientId(raw) !== null;
}
