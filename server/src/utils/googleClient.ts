import { OAuth2Client } from "google-auth-library";
import env from "./envalid";
import { normalizeGoogleClientId } from "./googleClientId";

let client: OAuth2Client | null = null;

/** The configured client ID, or null when Google Sign-In is unusable. */
export function getGoogleClientId(): string | null {
  return normalizeGoogleClientId(env.GOOGLE_CLIENT_ID);
}

/**
 * Returns an id-token verifier bound to the configured client ID.
 * Returns null when no usable client ID is configured so callers can answer with an
 * explicit "not available" state instead of attempting a verification that must fail.
 */
export function getGoogleClient(): OAuth2Client | null {
  const clientId = getGoogleClientId();
  if (!clientId) return null;

  if (!client) {
    client = new OAuth2Client(clientId);
  }

  return client;
}
