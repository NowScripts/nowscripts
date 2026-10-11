import { cleanEnv } from "envalid";
import { port, str, bool } from "envalid/dist/validators";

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
    ["SMTP_FROM", env.SMTP_FROM],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missingMailConfig.length > 0) {
    throw new Error(`Missing production email configuration: ${missingMailConfig.join(", ")}`);
  }
}

export default env;
