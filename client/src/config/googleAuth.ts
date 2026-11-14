/**
 * Google Identity Services configuration.
 *
 * Vite inlines `import.meta.env.VITE_*` at build time, so the client ID must be
 * present in the build environment and the frontend rebuilt for a change to apply.
 * Only the *client* ID belongs here - a Google client secret must never reach the browser.
 *
 * `VITE_GOOGLE_CLIENT_ID` must be a Google OAuth **Web application** client ID
 * (`123456789012-xxxxxxxx.apps.googleusercontent.com`), not an API key and not a
 * service-account credential.
 */

const GOOGLE_CLIENT_ID_PATTERN = /^\d{6,}-[a-z0-9_-]{16,}\.apps\.googleusercontent\.com$/i;

/** Values that indicate the variable was never replaced by a real client ID. */
const PLACEHOLDER_VALUES = new Set([
  "missing-client-id",
  "your-client-id",
  "your-google-client-id",
  "changeme",
  "placeholder",
  "undefined",
  "null",
]);

/** Google Identity Services only accepts button widths between these bounds. */
export const GOOGLE_BUTTON_MIN_WIDTH = 200;
export const GOOGLE_BUTTON_MAX_WIDTH = 400;

export const GOOGLE_UNAVAILABLE_MESSAGE =
  "Google Sign-In is temporarily unavailable. Please use email sign-up or try again later.";

/**
 * Returns a usable client ID, or null when the value is missing, a placeholder,
 * or clearly not a Google OAuth Web client ID.
 */
export function resolveGoogleClientId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;

  const value = raw.trim();
  if (!value || PLACEHOLDER_VALUES.has(value.toLowerCase())) return null;

  return GOOGLE_CLIENT_ID_PATTERN.test(value) ? value : null;
}

let lastRawValue: unknown;
let lastResolvedValue: string | null = null;

/**
 * The configured Google OAuth Web client ID, or null when Google Sign-In is unusable.
 * Returns null - never a placeholder - when configuration is missing.
 */
export function getGoogleClientId(): string | null {
  const raw = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (raw !== lastRawValue) {
    lastRawValue = raw;
    lastResolvedValue = resolveGoogleClientId(raw);
  }

  return lastResolvedValue;
}

export function isGoogleSignInConfigured(): boolean {
  return getGoogleClientId() !== null;
}

/**
 * Clamps a measured container width to the range Google accepts.
 * The surrounding container stays responsive; only the button gets a pixel width.
 */
export function clampGoogleButtonWidth(containerWidth: number): number {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0) {
    return GOOGLE_BUTTON_MAX_WIDTH;
  }

  const floored = Math.floor(containerWidth);
  return Math.min(
    Math.max(floored, GOOGLE_BUTTON_MIN_WIDTH),
    GOOGLE_BUTTON_MAX_WIDTH
  );
}

/**
 * Developer diagnostic. Reports only whether configuration is usable and which
 * variable to set - never a secret, and never a fabricated placeholder value.
 */
export function logGoogleConfigDiagnostic(): void {
  if (isGoogleSignInConfigured()) {
    console.info(
      "[google-auth] Google Sign-In is configured with a Google OAuth Web client ID."
    );
    return;
  }

  console.warn(
    "[google-auth] VITE_GOOGLE_CLIENT_ID is missing or invalid. Google Sign-In stays " +
      "visible but disabled. Set VITE_GOOGLE_CLIENT_ID to a Google OAuth Web client ID " +
      "(…apps.googleusercontent.com) in the build environment and rebuild the frontend."
  );
}
