import { describe, expect, test } from "vitest";
import {
  AUTH_REQUEST_TIMEOUT_MS,
  describeAuthFailure,
  interpretRegisterSuccess,
} from "./authRequests";

const axiosError = (data: unknown, status = 400) => ({ response: { status, data } });

describe("AUTH_REQUEST_TIMEOUT_MS", () => {
  test("is bounded and longer than the backend mail deadline", () => {
    expect(AUTH_REQUEST_TIMEOUT_MS).toBeGreaterThan(0);
    expect(AUTH_REQUEST_TIMEOUT_MS).toBeLessThanOrEqual(60000);
    // MAIL_TIMEOUT_MS defaults to 15000 server-side, so the server's real error
    // reaches the user before the client aborts.
    expect(AUTH_REQUEST_TIMEOUT_MS).toBeGreaterThan(15000);
  });
});

describe("interpretRegisterSuccess", () => {
  test("uses the server message and treats the account as pending verification", () => {
    const outcome = interpretRegisterSuccess({
      message: "Confirmation code sent. Check your email to activate your account.",
      verificationRequired: true,
    });

    expect(outcome.message).toContain("Confirmation code sent");
    expect(outcome.verificationRequired).toBe(true);
  });

  test("falls back to a safe message for an unexpected response body", () => {
    const outcome = interpretRegisterSuccess(undefined);
    expect(outcome.message).toBe("Confirmation code sent. Check your email.");
    expect(outcome.verificationRequired).toBe(true);
  });
});

describe("describeAuthFailure", () => {
  test("reports the pending state when the confirmation email could not be delivered", () => {
    const failure = describeAuthFailure(
      axiosError({
        message: "We could not send the confirmation email.",
        code: "EMAIL_DELIVERY_FAILED",
        email: "learner@example.com",
        emailSent: false,
        canResend: true,
      }, 503),
      "signup"
    );

    expect(failure.message).toBe("We could not send the confirmation email.");
    expect(failure.verificationRequired).toBe(true);
    expect(failure.accountPending).toBe(true);
    expect(failure.canResend).toBe(true);
    expect(failure.email).toBe("learner@example.com");
    // Raw provider details must never be surfaced.
    expect(failure.message).not.toMatch(/SMTP|EAUTH|ECONNREFUSED|resend\.com/i);
  });

  test("reports the pending state for a retried signup without creating a duplicate", () => {
    const failure = describeAuthFailure(
      axiosError({
        message: "An account with this email is already waiting for confirmation.",
        code: "ACCOUNT_EXISTS_PENDING",
        email: "learner@example.com",
        canResend: true,
      }, 409),
      "signup"
    );

    expect(failure.accountPending).toBe(true);
    expect(failure.verificationRequired).toBe(true);
    expect(failure.canResend).toBe(true);
  });

  test("a password-reset mail failure is not treated as a pending signup", () => {
    // POST /auth/forgot-password reuses EMAIL_DELIVERY_FAILED but sends no
    // verificationRequired/canResend flag, so the user must not be sent to the
    // email-confirmation screen.
    const failure = describeAuthFailure(
      axiosError(
        { message: "Email could not be sent. Try again later.", code: "EMAIL_DELIVERY_FAILED" },
        500
      ),
      "other"
    );

    expect(failure.message).toBe("Email could not be sent. Try again later.");
    expect(failure.verificationRequired).toBe(false);
    expect(failure.accountPending).toBe(false);
    expect(failure.canResend).toBe(false);
  });

  test("a timeout offers the resend path instead of retrying account creation", () => {
    const failure = describeAuthFailure({ code: "ECONNABORTED" }, "signup");

    expect(failure.message).toContain("timed out");
    expect(failure.verificationRequired).toBe(true);
    expect(failure.canResend).toBe(true);
  });

  test("a network failure during signup still offers recovery", () => {
    const failure = describeAuthFailure({ code: "ERR_NETWORK" }, "signup");

    expect(failure.message).toContain("could not reach the server");
    expect(failure.canResend).toBe(true);
  });

  test("a plain rejection does not offer the resend path", () => {
    const failure = describeAuthFailure(
      axiosError({ message: "Invalid email or password" }, 401),
      "other"
    );

    expect(failure.message).toBe("Invalid email or password");
    expect(failure.verificationRequired).toBe(false);
    expect(failure.canResend).toBe(false);
  });

  test("never leaks an unexpected error object to the user", () => {
    const failure = describeAuthFailure(
      axiosError({ error: "smtp 550 domain not verified" }, 500),
      "signup"
    );

    expect(failure.message).toBe("An error occurred. Please try again.");
  });
});
