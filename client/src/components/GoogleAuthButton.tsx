import { GoogleLogin } from "@react-oauth/google";
import { googleIcon } from "../assets/icons";
import useElementWidth from "../hooks/useElementWidth";
import {
  GOOGLE_BUTTON_MAX_WIDTH,
  GOOGLE_UNAVAILABLE_MESSAGE,
  clampGoogleButtonWidth,
  isGoogleSignInConfigured,
} from "../config/googleAuth";
type GoogleAuthButtonProps = {
  /** Receives the Google ID-token credential for backend verification. */
  onSuccess: (credentialResponse: { credential?: string }) => void;
  onError?: () => void;
  /** One Tap is only requested once a real client ID is available. */
  useOneTap?: boolean;
};

/**
 * The single place Google Sign-In is rendered, shared by the login screen,
 * the create-account screen and the sign-in box.
 *
 * The button is always visible. When `VITE_GOOGLE_CLIENT_ID` is missing or invalid
 * it renders in a clearly unavailable state instead of initialising Google
 * Identity Services with a placeholder client ID (which produces
 * `client_id=missing-client-id` and 403 responses from Google).
 */
export function GoogleAuthButton({
  onSuccess,
  onError,
  useOneTap = false,
}: GoogleAuthButtonProps) {
  const [containerRef, containerWidth] = useElementWidth<HTMLDivElement>(
    GOOGLE_BUTTON_MAX_WIDTH
  );

  // Google only accepts a pixel width between 200 and 400.
  const buttonWidth = clampGoogleButtonWidth(containerWidth);

  if (isGoogleSignInConfigured()) {
    return (
      <div className="w-full flex flex-col items-center" data-google-sign-in="configured">
        <div ref={containerRef} className="w-full flex justify-center">
          <GoogleLogin
            // A new key remounts the button container so a width change replaces the
            // rendered iframe rather than stacking a second one next to it.
            key={buttonWidth}
            onSuccess={onSuccess}
            onError={onError}
            useOneTap={useOneTap}
            theme="outline"
            size="large"
            text="continue_with"
            width={buttonWidth}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center" data-google-sign-in="unconfigured">
      <div ref={containerRef} className="w-full flex justify-center">
        <button
          type="button"
          disabled
          aria-disabled="true"
          title={GOOGLE_UNAVAILABLE_MESSAGE}
          style={{
            width: buttonWidth,
            maxWidth: "100%",
            height: 40,
            border: "1px solid #dadce0",
            borderRadius: 4,
            background: "#ffffff",
            color: "#9aa0a6",
            fontFamily: "Roboto, Inter, Arial, sans-serif",
            fontSize: 14,
            fontWeight: 500,
            cursor: "not-allowed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            opacity: 0.7,
          }}
        >
          <span aria-hidden="true" style={{ display: "flex", opacity: 0.6 }}>
            {googleIcon}
          </span>
          <span>Continue with Google</span>
        </button>
      </div>
      <p className="text-[12px] text-gray-500 mt-2 text-center leading-[18px]">
        Google Sign-In is temporarily unavailable. Please continue with email.
      </p>
    </div>
  );
}

export default GoogleAuthButton;
