import { afterEach, describe, expect, test, vi } from "vitest";
import {
  GOOGLE_BUTTON_MAX_WIDTH,
  GOOGLE_BUTTON_MIN_WIDTH,
  clampGoogleButtonWidth,
  getGoogleClientId,
  isGoogleSignInConfigured,
  logGoogleConfigDiagnostic,
  resolveGoogleClientId,
} from "./googleAuth";

const VALID_CLIENT_ID =
  "123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com";

function configure(rawValue: string) {
  vi.stubEnv("VITE_GOOGLE_CLIENT_ID", rawValue);
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("resolveGoogleClientId", () => {
  test("never accepts a placeholder or an empty value", () => {
    for (const value of [
      undefined,
      null,
      "",
      "   ",
      "missing-client-id",
      "MISSING-CLIENT-ID",
      "your-client-id",
      "changeme",
      "undefined",
      "null",
      12345,
    ]) {
      expect(resolveGoogleClientId(value)).toBeNull();
    }
  });

  test("rejects credentials that are not a Google OAuth Web client ID", () => {
    // An API key, a service-account style value and a bare domain must all be refused.
    expect(resolveGoogleClientId("AIzaSyD-1234567890abcdefghijklmnopqrst")).toBeNull();
    expect(
      resolveGoogleClientId("123456789012-abcdef.apps.googleusercontent.com")
    ).toBeNull();
    expect(resolveGoogleClientId("nowscripts.in")).toBeNull();
    expect(resolveGoogleClientId("https://nowscripts.in")).toBeNull();
  });

  test("accepts a Web client ID and trims surrounding whitespace", () => {
    expect(resolveGoogleClientId(VALID_CLIENT_ID)).toBe(VALID_CLIENT_ID);
    expect(resolveGoogleClientId(`  ${VALID_CLIENT_ID}  `)).toBe(VALID_CLIENT_ID);
  });
});

describe("clampGoogleButtonWidth", () => {
  // Container widths available to the button in the signup modal
  // (viewport minus page gutter and card padding).
  test("keeps the button inside Google's supported range at every target viewport", () => {
    const containers = { "320px": 224, "375px": 279, "400px": 304, desktop: 356 };

    for (const [label, available] of Object.entries(containers)) {
      const width = clampGoogleButtonWidth(available);
      expect(width, label).toBeGreaterThanOrEqual(GOOGLE_BUTTON_MIN_WIDTH);
      expect(width, label).toBeLessThanOrEqual(GOOGLE_BUTTON_MAX_WIDTH);
      expect(width, label).toBeLessThanOrEqual(available);
    }
  });

  test("clamps instead of emitting an unusable value", () => {
    expect(clampGoogleButtonWidth(150)).toBe(GOOGLE_BUTTON_MIN_WIDTH);
    expect(clampGoogleButtonWidth(0)).toBe(GOOGLE_BUTTON_MAX_WIDTH);
    expect(clampGoogleButtonWidth(Number.NaN)).toBe(GOOGLE_BUTTON_MAX_WIDTH);
    expect(clampGoogleButtonWidth(1200)).toBe(GOOGLE_BUTTON_MAX_WIDTH);
  });

  test("always returns an integer, never a percentage string", () => {
    for (const available of [224, 279, 304, 356, 400]) {
      const width = clampGoogleButtonWidth(available);
      expect(typeof width).toBe("number");
      expect(Number.isInteger(width)).toBe(true);
      expect(String(width)).not.toContain("%");
    }
  });
});

describe("build-time configuration", () => {
  test("missing configuration does not fall back to a placeholder client ID", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    configure("missing-client-id");

    expect(getGoogleClientId()).toBeNull();
    expect(isGoogleSignInConfigured()).toBe(false);
    // The placeholder must never be treated as a usable client ID.
    expect(getGoogleClientId()).not.toBe("missing-client-id");

    logGoogleConfigDiagnostic();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain("VITE_GOOGLE_CLIENT_ID");
  });

  test("an empty variable leaves Google Sign-In unavailable", () => {
    configure("");
    expect(getGoogleClientId()).toBeNull();
    expect(isGoogleSignInConfigured()).toBe(false);
  });

  test("a valid client ID is reported exactly as configured", () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    configure(` ${VALID_CLIENT_ID} `);

    expect(getGoogleClientId()).toBe(VALID_CLIENT_ID);
    expect(isGoogleSignInConfigured()).toBe(true);

    logGoogleConfigDiagnostic();
    expect(info).toHaveBeenCalledTimes(1);
  });
});
