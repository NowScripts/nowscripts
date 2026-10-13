/**
 * Minimal structured logger.
 *
 * Every line is a single JSON object so hosting log search can filter on `event`,
 * `requestId` or `code`. Values are sanitized before they are written: credentials,
 * OTP codes and tokens must never reach the logs.
 */

type LogLevel = "info" | "warn" | "error";

type LogFields = Record<string, unknown>;

// Anything that looks like a credential is replaced before it can be logged.
const REDACTIONS: Array<[RegExp, string]> = [
  [/\b(re|sk|pk)_[A-Za-z0-9_-]{6,}/g, "$1_***"],
  [/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer ***"],
  [/\bAIza[A-Za-z0-9_-]{10,}/g, "AIza***"],
  [
    /\b(password|passwd|pass|secret|token|otp|code|credential|authorization)\b(\s*[:=]\s*)"?[^"\s,;&]+"?/gi,
    "$1$2***",
  ],
];

const MAX_REASON_LENGTH = 300;

/** Strips credentials from a free-text value and bounds its length. */
export function redact(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;

  const text = typeof value === "string" ? value : String(value);

  let sanitized = text;
  for (const [pattern, replacement] of REDACTIONS) {
    sanitized = sanitized.replace(pattern, replacement);
  }

  return sanitized.length > MAX_REASON_LENGTH
    ? `${sanitized.slice(0, MAX_REASON_LENGTH)}…`
    : sanitized;
}

function sanitizeFields(fields: LogFields): LogFields {
  const clean: LogFields = {};

  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null) continue;

    if (typeof value === "string") {
      clean[key] = redact(value);
    } else if (typeof value === "number" || typeof value === "boolean") {
      clean[key] = value;
    } else {
      // Never serialize arbitrary objects: they may carry request bodies or errors.
      clean[key] = redact(JSON.stringify(value));
    }
  }

  return clean;
}

export function logEvent(level: LogLevel, event: string, fields: LogFields = {}): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    event,
    ...sanitizeFields(fields),
  });

  if (level === "error") {
    console.error(line);
    return;
  }
  if (level === "warn") {
    console.warn(line);
    return;
  }
  console.log(line);
}

/**
 * Describes a nodemailer/SMTP failure using provider metadata only.
 * The raw error message is included in redacted form because provider text such as
 * "550 Domain not verified" is the most useful signal for diagnosing delivery.
 */
export function describeMailError(error: unknown): LogFields {
  const candidate = error as {
    code?: unknown;
    responseCode?: unknown;
    command?: unknown;
    message?: unknown;
  } | null;

  return {
    providerCode: typeof candidate?.code === "string" ? candidate.code : undefined,
    providerResponseCode:
      typeof candidate?.responseCode === "number" ? candidate.responseCode : undefined,
    providerCommand: typeof candidate?.command === "string" ? candidate.command : undefined,
    reason: redact(candidate?.message),
  };
}
