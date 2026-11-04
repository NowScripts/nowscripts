import { cleanEnv } from "envalid";
import { port, str, bool, num } from "envalid/dist/validators";
import { logEvent } from "./log";
import { normalizeGoogleClientId } from "./googleClientId";

const isProduction = process.env.NODE_ENV === "production";

const env = cleanEnv(process.env, {
  PORT: port({ default: 5000 }),
  MONGO_URI: str({ default: "mongodb://localhost:27017/medium-clone" }),
  JWT_SECRET: str({ default: "default-secret-do-not-use" }),
  JWT_REFRESH_SECRET: str({ default: "default-refresh-do-not-use" }),
  DEV: bool({ default: !isProduction }),
  CLIENT_URL: str({ default: "http://localhost:5173" }),
  email: str({ default: "" }),
  password: str({ default: "" }),
  GOOGLE_CLIENT_ID: str({ default: "" }),
  SMTP_HOST: str({ default: "" }),
  SMTP_PORT: port({ default: 0 }),
  SMTP_USER: str({ default: "" }),
  SMTP_PASS: str({ default: "" }),
  SMTP_FROM: str({ default: "NowScripts <onboarding@resend.dev>" }),
  // Hard ceiling for one mail delivery attempt; keeps the signup response bounded.
  MAIL_TIMEOUT_MS: num({ default: 15000 }),
  CLOUDINARY_CLOUD_NAME: str({ default: "" }),
  CLOUDINARY_API_KEY: str({ default: "" }),
  CLOUDINARY_API_SECRET: str({ default: "" }),
  GEMINI_API_KEY: str({ default: "" }),
  SARVAM_API_KEY: str({ default: "" }),
});

if (isProduction) {
  const missingMailConfig = [
    ["SMTP_HOST", env.SMTP_HOST],
    ["SMTP_PORT", env.SMTP_PORT],
    ["SMTP_USER", env.SMTP_USER],
    ["SMTP_PASS", env.SMTP_PASS],
    ["SMTP_FROM", process.env.SMTP_FROM],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missingMailConfig.length > 0) {
    throw new Error(`Missing production email configuration: ${missingMailConfig.join(", ")}`);
  }
}

// Boot diagnostics. Host/port identify the provider and sender domain; credentials,
// OTP codes and tokens are never logged.
export function logConfigurationDiagnostics(): void {
  logEvent("info", "config.mail", {
    configured: Boolean(env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS),
    host: env.SMTP_HOST || "(unset)",
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    from: env.SMTP_FROM,
    timeoutMs: env.MAIL_TIMEOUT_MS,
  });

  const googleClientId = normalizeGoogleClientId(env.GOOGLE_CLIENT_ID);
  if (googleClientId) {
    logEvent("info", "config.google_client_id", { configured: true });
  } else if (isProduction) {
    logEvent("warn", "config.google_client_id", {
      configured: false,
      impact: "Google Sign-In is unavailable; email sign-up still works.",
      fix: "Set GOOGLE_CLIENT_ID to a Google OAuth Web client ID and redeploy the backend.",
    });
  }
}

export default env;
