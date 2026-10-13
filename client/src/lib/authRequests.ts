/**
 * Turns raw auth request outcomes into UI state.
 *
 * Kept separate from the components so the failure paths can be tested directly:
 * a failed or timed-out signup must always clear the spinner and point the user at
 * a recovery path instead of leaving the form waiting.
 */

/**
 * Bounded client-side wait for auth requests. Kept above the backend's mail deadline
 * (MAIL_TIMEOUT_MS, 15s by default) so the server's real error wins the race.
 */
export const AUTH_REQUEST_TIMEOUT_MS = 25000;

export type AuthFailureContext = "signup" | "other";

export type AuthFailure = {
  /** Safe, user-facing text. Never contains provider details. */
  message: string;
  /** The account still needs email confirmation, so offer the confirmation screen. */
  verificationRequired: boolean;
  /** An account for this address already exists but is not confirmed yet. */
  accountPending: boolean;
  /** Address to pre-fill on the confirmation screen, when the server supplied one. */
  email?: string;
  /** Whether offering "Resend confirmation code" is safe. */
  canResend: boolean;
};

type ErrorShape = {
  code?: unknown;
  response?: { status?: unknown; data?: unknown };
};

const UNEXPECTED_MESSAGE = "An error occurred. Please try again.";
const NETWORK_MESSAGE =
  "We could not reach the server. Check your connection and try again.";
const SIGNUP_TIMEOUT_MESSAGE =
  "The request timed out. Your account may already have been created — use “Resend confirmation code” or try logging in.";
const REQUEST_TIMEOUT_MESSAGE = "The request timed out. Please try again.";

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : undefined;

const readString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** Response shape of a successful `POST /auth/register`. */
export function interpretRegisterSuccess(data: unknown): {
  message: string;
  verificationRequired: boolean;
} {
  const payload = asRecord(data);

  return {
    message:
      readString(payload?.message) ??
      "Confirmation code sent. Check your email.",
    verificationRequired: payload?.verificationRequired !== false,
  };
}

/** Maps a thrown request error onto the state the form should show. */
export function describeAuthFailure(
  error: unknown,
  context: AuthFailureContext = "other"
): AuthFailure {
  const axiosError = (error ?? {}) as ErrorShape;
  const data = asRecord(axiosError.response?.data);
  const code = readString(data?.code);
  const serverMessage = readString(data?.message);
  const email = readString(data?.email);
  const isSignup = context === "signup";

  // No response: the request timed out or the connection failed, so the server may
  // still have created the account. Never retry creation - surface the recovery path.
  if (!axiosError.response) {
    const timedOut =
      axiosError.code === "ECONNABORTED" || axiosError.code === "ETIMEDOUT";

    return {
      message: timedOut
        ? isSignup
          ? SIGNUP_TIMEOUT_MESSAGE
          : REQUEST_TIMEOUT_MESSAGE
        : NETWORK_MESSAGE,
      verificationRequired: isSignup,
      accountPending: false,
      email,
      canResend: isSignup,
    };
  }

  // Registration and resend say explicitly that an unconfirmed account is waiting;
  // other endpoints reuse EMAIL_DELIVERY_FAILED (password reset) and must not be
  // turned into a pending-account prompt.
  const pendingAccount =
    code === "ACCOUNT_EXISTS_PENDING" ||
    (code === "EMAIL_DELIVERY_FAILED" &&
      (data?.verificationRequired === true || data?.canResend === true));

  if (pendingAccount) {
    return {
      message: serverMessage ?? UNEXPECTED_MESSAGE,
      verificationRequired: true,
      accountPending: true,
      email,
      canResend: true,
    };
  }

  return {
    message: serverMessage ?? UNEXPECTED_MESSAGE,
    verificationRequired: false,
    accountPending: false,
    email,
    canResend: false,
  };
}
