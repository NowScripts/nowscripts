import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { GoogleAuthButton } from "./GoogleAuthButton";

/**
 * Records every attempt to render the real Google button.
 * If Google Identity Services were ever initialised with a placeholder client ID this
 * mock would be called while the configuration is missing.
 */
const googleRenders = vi.hoisted(() => [] as Array<Record<string, unknown>>);

vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: { children: unknown }) => children,
  GoogleLogin: (props: Record<string, unknown>) => {
    googleRenders.push(props);
    return null;
  },
}));

const VALID_CLIENT_ID =
  "123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com";

function renderButton(rawClientId: string, useOneTap = false) {
  vi.stubEnv("VITE_GOOGLE_CLIENT_ID", rawClientId);

  return renderToStaticMarkup(
    <GoogleAuthButton onSuccess={() => undefined} useOneTap={useOneTap} />
  );
}

beforeEach(() => {
  googleRenders.length = 0;
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GoogleAuthButton", () => {
  test("does not initialise Google when the client ID is the old placeholder", () => {
    const markup = renderButton("missing-client-id");

    // The core regression: no Google button is rendered, so no request carrying
    // client_id=missing-client-id can be made and no /gsi/status 403 can occur.
    expect(googleRenders).toHaveLength(0);
    expect(markup).toContain('data-google-sign-in="unconfigured"');
    expect(markup).not.toContain('data-google-sign-in="configured"');
  });

  test("keeps a visible, clearly unavailable button instead of hiding Google Sign-In", () => {
    const markup = renderButton("");

    expect(markup).toContain("Continue with Google");
    expect(markup).toContain("disabled");
    expect(markup).toContain("temporarily unavailable");
  });

  test("passes a numeric pixel width within Google's range when configured", () => {
    const markup = renderButton(VALID_CLIENT_ID, true);

    expect(markup).toContain('data-google-sign-in="configured"');
    expect(googleRenders).toHaveLength(1);

    const { width, useOneTap } = googleRenders[0];
    expect(typeof width).toBe("number");
    expect(width).toBeGreaterThanOrEqual(200);
    expect(width).toBeLessThanOrEqual(400);
    // The invalid value that produced "Provided button width is invalid: 100%".
    expect(width).not.toBe("100%");
    expect(useOneTap).toBe(true);
  });

  test("stays visible whichever availability state applies", () => {
    const unavailable = renderButton("missing-client-id");
    expect(unavailable).toContain("Continue with Google");

    const available = renderButton(VALID_CLIENT_ID);
    expect(available.length).toBeGreaterThan(0);
    expect(googleRenders).toHaveLength(1);
  });
});
