import nodemailer, { Transporter } from "nodemailer";
// nodemailer ships no declarations of its own, so this resolves to @types/nodemailer.
// Only the SMTPTransport overload accepts host/port/secure/auth and the three timeouts;
// SMTPTransport.Options is what keeps createTransport on that overload.
import type SMTPTransport from "nodemailer/lib/smtp-transport";
import env from "./envalid";
import { describeMailError, logEvent } from "./log";

/**
 * Sanitized reason a message could not be handed to the provider.
 * These codes are safe for logs and for internal branching; they are never shown to users.
 */
export type MailFailureCode =
  | "MAIL_NOT_CONFIGURED"
  | "MAIL_TIMEOUT"
  | "MAIL_CONNECTION_FAILED"
  | "MAIL_AUTH_FAILED"
  | "MAIL_REJECTED"
  | "MAIL_SEND_FAILED";

export type MailResult =
  | { ok: true; messageId: string }
  | { ok: false; code: MailFailureCode };

type MailContext = {
  requestId?: string;
  kind: "email_verification" | "password_reset";
};

/** Hard ceiling for a single delivery attempt, including the SMTP handshake. */
const DELIVERY_DEADLINE_MS = env.MAIL_TIMEOUT_MS;
// Kept below the deadline so nodemailer usually reports the real cause first.
const CONNECTION_TIMEOUT_MS = Math.min(6000, DELIVERY_DEADLINE_MS);
const GREETING_TIMEOUT_MS = Math.min(6000, DELIVERY_DEADLINE_MS);
const SOCKET_TIMEOUT_MS = Math.min(12000, DELIVERY_DEADLINE_MS);

export function isMailConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS);
}

// Sending is one-shot per message, so the non-pooled SMTP transport is used. The type
// parameters mirror the overload createTransport returns for SMTPTransport.Options,
// which keeps SentMessageInfo (and therefore MailResult.messageId) strongly typed.
let transporter: Transporter<SMTPTransport.SentMessageInfo, SMTPTransport.Options> | null = null;

/**
 * Options for the single-shot SMTP transport.
 *
 * `pool` is deliberately absent: it is not a member of SMTPTransport.Options (only
 * SMTPPool.Options declares it, as the literal `true`), and nodemailer picks the pooled
 * transport with `if (options.pool)` — so omitting it is the same non-pooled runtime
 * behaviour as the previous `pool: false`, without the type error.
 */
function createTransportOptions(): SMTPTransport.Options {
  return {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465, // 465 is implicit TLS, 587 upgrades with STARTTLS
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    // Without these, a blocked outbound port leaves the HTTP request open for
    // nodemailer's 120s default and the signup form spins until the user gives up.
    connectionTimeout: CONNECTION_TIMEOUT_MS,
    greetingTimeout: GREETING_TIMEOUT_MS,
    socketTimeout: SOCKET_TIMEOUT_MS,
  };
}

function getTransporter(): Transporter<
  SMTPTransport.SentMessageInfo,
  SMTPTransport.Options
> | null {
  if (!isMailConfigured()) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport(createTransportOptions());
  }

  return transporter;
}

function classifyFailure(error: unknown): MailFailureCode {
  const code = (error as { code?: unknown } | null)?.code;
  const responseCode = (error as { responseCode?: unknown } | null)?.responseCode;
  const normalized = typeof code === "string" ? code : "";

  if (normalized === "MAIL_DEADLINE_EXCEEDED") return "MAIL_TIMEOUT";
  if (normalized === "ETIMEDOUT" || normalized === "ESOCKET" || normalized === "ECONNECTION") {
    return "MAIL_TIMEOUT";
  }
  if (
    normalized === "ECONNREFUSED" ||
    normalized === "ENOTFOUND" ||
    normalized === "EHOSTUNREACH" ||
    normalized === "ENETUNREACH" ||
    normalized === "EDNS"
  ) {
    return "MAIL_CONNECTION_FAILED";
  }
  if (normalized === "EAUTH") return "MAIL_AUTH_FAILED";
  if (
    normalized === "EENVELOPE" ||
    (typeof responseCode === "number" && responseCode >= 500)
  ) {
    return "MAIL_REJECTED";
  }

  return "MAIL_SEND_FAILED";
}

type OutgoingMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

/**
 * Sends one message with a bounded deadline.
 * Always resolves: the HTTP response must complete even when the provider stalls.
 */
async function deliver(message: OutgoingMessage, context: MailContext): Promise<MailResult> {
  const activeTransporter = getTransporter();

  if (!activeTransporter) {
    logEvent("error", "mail.not_configured", {
      requestId: context.requestId,
      kind: context.kind,
    });
    return { ok: false, code: "MAIL_NOT_CONFIGURED" };
  }

  let deadline: NodeJS.Timeout | undefined;
  const startedAt = Date.now();

  try {
    const sendPromise = activeTransporter.sendMail({
      from: env.SMTP_FROM,
      ...message,
    });
    // If the deadline wins the race the send may still settle later; swallow that
    // so it cannot become an unhandled rejection.
    sendPromise.catch(() => undefined);

    const info = await Promise.race([
      sendPromise,
      new Promise<never>((_resolve, reject) => {
        deadline = setTimeout(
          () => reject(Object.assign(new Error("Mail delivery deadline exceeded"), {
            code: "MAIL_DEADLINE_EXCEEDED",
          })),
          DELIVERY_DEADLINE_MS
        );
      }),
    ]);

    logEvent("info", "mail.delivered", {
      requestId: context.requestId,
      kind: context.kind,
      messageId: info.messageId,
      durationMs: Date.now() - startedAt,
    });

    return { ok: true, messageId: info.messageId };
  } catch (error) {
    const failureCode = classifyFailure(error);

    logEvent("error", "mail.delivery_failed", {
      requestId: context.requestId,
      kind: context.kind,
      code: failureCode,
      durationMs: Date.now() - startedAt,
      ...describeMailError(error),
    });

    // Drop whichever sockets the stalled attempt left behind.
    try {
      activeTransporter.close();
      transporter = null;
    } catch {
      transporter = null;
    }

    return { ok: false, code: failureCode };
  } finally {
    if (deadline) clearTimeout(deadline);
  }
}

export const sendOTP = async (
  email: string,
  name: string,
  otp: string,
  context: Partial<MailContext> = {}
): Promise<MailResult> =>
  deliver(
    {
      to: email,
      subject: "NowScripts Password Reset",
      text: `Hello ${name},\n\nWe received a request to reset your password.\n\nYour verification code is:\n\n${otp}\n\nThis code expires in 10 minutes.\n\nIf you did not request this reset, please ignore this email.\n\nRegards,\nNowScripts Team`,
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Hello ${name},</h2>
        <p>We received a request to reset your password.</p>
        <p>Your verification code is:</p>
        <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; border-radius: 5px;">
          ${otp}
        </div>
        <p>This code expires in <strong>10 minutes</strong>.</p>
        <p>If you did not request this reset, please ignore this email.</p>
        <br/>
        <p>Regards,<br/>NowScripts Team</p>
      </div>
    `,
    },
    { kind: "password_reset", requestId: context.requestId }
  );

export const sendEmailVerification = async (
  email: string,
  name: string,
  otp: string,
  context: Partial<MailContext> = {}
): Promise<MailResult> =>
  deliver(
    {
      to: email,
      subject: "Confirm your NowScripts account",
      text: `Hello ${name},\n\nConfirm your NowScripts account with this code:\n\n${otp}\n\nThis code expires in 10 minutes.\n\nRegards,\nNowScripts Team`,
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to NowScripts, ${name}!</h2>
        <p>Use the verification code below to confirm your email address and activate your account.</p>
        <div style="background:#f4f4f4;padding:15px;text-align:center;font-size:24px;font-weight:bold;letter-spacing:5px;margin:20px 0;border-radius:5px;">${otp}</div>
        <p>This code expires in <strong>10 minutes</strong>.</p>
        <p>If you did not create this account, you can ignore this email.</p>
        <p>Regards,<br/>NowScripts Team</p>
      </div>
    `,
    },
    { kind: "email_verification", requestId: context.requestId }
  );
