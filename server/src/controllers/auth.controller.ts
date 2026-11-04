import asyncHandler from "express-async-handler";
import axios from "axios";
import User from "../models/user";
import jwt from "jsonwebtoken";
import qs from "qs";
import env from "../utils/envalid";
import Token from "../models/token";
import Session from "../models/session";
import PasswordReset from "../models/password_reset";
import ActivityLog from "../models/activity_log";
import { JWTPayload } from "../middlewares/auth";
import ServerError from "../utils/ServerError";
import bcrypt from "bcryptjs";
import { avatarUrl } from "../utils/avatarUrl";
import otpGenerator from "otp-generator";
import { sendOTP, sendEmailVerification, isMailConfigured } from "../utils/mailer";
import EmailVerification from "../models/email_verification";
import { logEvent } from "../utils/log";
import { getGoogleClient, getGoogleClientId } from "../utils/googleClient";

const VERIFICATION_TTL_MS = 10 * 60 * 1000;
const MAX_VERIFICATION_ATTEMPTS = 5;

// Kept identical for every resend outcome so the endpoint cannot be used to check
// whether an arbitrary address is registered.
const RESEND_GENERIC_MESSAGE =
  "If an unconfirmed account exists for this email, a new confirmation code has been sent.";

const ACCOUNT_PENDING_MESSAGE =
  "An account with this email is already waiting for confirmation. Use “Resend confirmation code” to get a new code.";

const EMAIL_DELIVERY_FAILED_MESSAGE =
  "We could not send the confirmation email. Your account was created and is waiting for confirmation — use “Resend confirmation code” to try again.";

const GOOGLE_UNAVAILABLE_MESSAGE =
  "Google Sign-In is temporarily unavailable. Please use email sign-up or try again later.";

/** Utility to log activity */
const logActivity = async (userId: string | any, action: string, ipAddress?: string, deviceInfo?: string, status: string = 'SUCCESS', details?: string) => {
  try {
    await ActivityLog.create({ userId, action, ipAddress, deviceInfo, status, details });
  } catch (err) {
    console.error("Failed to log activity:", err);
  }
};

/** Support-friendly identifier that does not write a full address to the logs. */
const maskEmail = (email: string): string => {
  const [local, domain] = email.split("@");
  if (!domain) return "***";
  const visible = local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(local.length - visible.length, 1))}@${domain}`;
};

/**
 * Stores a fresh single-use confirmation code and attempts delivery.
 * The record is written before the send so a failed delivery can be recovered by
 * "Resend confirmation code" without creating another account.
 */
const issueVerificationCode = async (
  user: { _id: any; name: string; email: string },
  requestId?: string
) => {
  const otp = otpGenerator.generate(6, {
    upperCaseAlphabets: false,
    specialChars: false,
    lowerCaseAlphabets: false,
  });

  await EmailVerification.findOneAndUpdate(
    { userId: user._id },
    {
      email: user.email,
      code: otp,
      attempts: 0,
      expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS),
    },
    { upsert: true, new: true }
  );

  return sendEmailVerification(user.email, user.name, otp, { requestId });
};


const generateTokens = async (userId: string, req: any) => {
  const access_token = jwt.sign({ _id: userId }, env.JWT_SECRET, { expiresIn: "30m" });
  const refresh_token = jwt.sign({ _id: userId }, env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
  
  // Save to Session instead of old Token model for new auth, but keep old Token for backward compatibility if needed
  await Session.create({
    userId,
    refreshToken: refresh_token,
    ipAddress: req.ip,
    deviceInfo: req.headers['user-agent'],
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  });

  return { access_token, refresh_token };
};

export const register = asyncHandler(async (req, res, next) => {
  const requestId = req.requestId;
  const { name, email, password, confirmPassword } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!name || !normalizedEmail || !password) {
    throw new ServerError(400, "Please provide all required fields", undefined, "VALIDATION_FAILED");
  }
  if (typeof confirmPassword !== "string" || password !== confirmPassword) {
    throw new ServerError(400, "Passwords do not match", undefined, "VALIDATION_FAILED");
  }

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    if (existingUser.authProviders.includes("google") && !existingUser.authProviders.includes("password")) {
      throw new ServerError(
        400,
        "This email is already registered using Google Sign-In. Please login with Google or use the Forgot Password option to create a password.",
        undefined,
        "ACCOUNT_USES_GOOGLE"
      );
    }

    if (!existingUser.isVerified) {
      // Matches the original failure mode directly: the previous attempt created the
      // account but never delivered the code. Reuse the existing account - a second
      // account is never created and the stored password is never overwritten from
      // this unauthenticated retry.
      logEvent("info", "auth.register_pending_account", {
        requestId,
        email: maskEmail(normalizedEmail),
      });

      res.status(409).json({
        message: ACCOUNT_PENDING_MESSAGE,
        code: "ACCOUNT_EXISTS_PENDING",
        email: normalizedEmail,
        verificationRequired: true,
        emailSent: false,
        canResend: true,
        requestId,
      });
      return;
    }

    throw new ServerError(
      400,
      "An account with this email already exists. Please login.",
      undefined,
      "ACCOUNT_EXISTS"
    );
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  let user;
  try {
    user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      authProviders: ["password"],
      isVerified: false,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      lists: [{ name: "Reading list", posts: [], images: [] }],
    });
  } catch (error) {
    // Concurrent submission for the same address: the unique email index rejected
    // this one, so the first attempt owns the account.
    if ((error as { code?: number })?.code === 11000) {
      logEvent("warn", "auth.register_concurrent_duplicate", {
        requestId,
        email: maskEmail(normalizedEmail),
      });

      res.status(409).json({
        message: ACCOUNT_PENDING_MESSAGE,
        code: "ACCOUNT_EXISTS_PENDING",
        email: normalizedEmail,
        verificationRequired: true,
        emailSent: false,
        canResend: true,
        requestId,
      });
      return;
    }
    throw error;
  }

  const delivery = await issueVerificationCode(
    { _id: user._id, name: user.name, email: normalizedEmail },
    requestId
  );

  if (!delivery.ok) {
    // The account deliberately stays pending and unverified: deleting it would strand
    // any code the provider may still have delivered, and the stored confirmation
    // record lets "Resend confirmation code" recover the signup.
    logEvent("error", "auth.register_email_failed", {
      requestId,
      mailCode: delivery.code,
      userId: String(user._id),
    });

    res.status(503).json({
      message: EMAIL_DELIVERY_FAILED_MESSAGE,
      code: "EMAIL_DELIVERY_FAILED",
      email: normalizedEmail,
      verificationRequired: true,
      emailSent: false,
      canResend: true,
      requestId,
    });
    return;
  }

  await logActivity(user._id, "REGISTER", req.ip, req.headers['user-agent']);

  res.status(201).json({
    message: "Confirmation code sent. Check your email to activate your account.",
    email: normalizedEmail,
    verificationRequired: true,
    emailSent: true,
    requestId,
  });
});


export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedEmail || !password) {
    throw new ServerError(400, "Please provide email and password");
  }

  const matchingUsers = await User.find({ email: normalizedEmail }).select("+password");

  if (matchingUsers.length === 0 || matchingUsers.every((matchingUser) => !matchingUser.isActive)) {
    throw new ServerError(401, "Invalid email or password");
  }
  if (matchingUsers.length > 1) {
    throw new ServerError(409, "Multiple accounts use this email. Please contact an administrator.");
  }

  const user = matchingUsers[0];
  if (user.authProviders.includes("password") && !user.isVerified) {
    throw new ServerError(403, "Please confirm your email before logging in.");
  }

  if (!user.authProviders.includes("password") || !user.password) {
    throw new ServerError(401, "This account uses Google Sign-In. Please login with Google.");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    await logActivity(user._id, "LOGIN", req.ip, req.headers['user-agent'], "FAILED", "Incorrect password");
    throw new ServerError(401, "Invalid email or password");
  }

  const { access_token, refresh_token } = await generateTokens(user._id.toString(), req);

  await logActivity(user._id, "LOGIN", req.ip, req.headers['user-agent']);

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    access_token,
    refresh_token
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
    const requestId = req.requestId;
    const { email, otp } = req.body;
    if (typeof email !== "string" || typeof otp !== "string" || !email.trim() || !/^\d{6}$/.test(otp)) {
      throw new ServerError(400, "Enter the 6-digit confirmation code.", undefined, "VALIDATION_FAILED");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const record = await EmailVerification.findOne({ email: normalizedEmail });
    if (!record || record.expiresAt <= new Date()) {
      throw new ServerError(
        400,
        "Confirmation code expired. Request a new code to continue.",
        undefined,
        "VERIFICATION_EXPIRED"
      );
    }
    if (record.attempts >= MAX_VERIFICATION_ATTEMPTS) {
      throw new ServerError(
        429,
        "Too many attempts. Request a new code to continue.",
        undefined,
        "VERIFICATION_ATTEMPTS_EXCEEDED"
      );
    }
    if (record.code !== otp) {
      await EmailVerification.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      throw new ServerError(400, "Invalid confirmation code.", undefined, "VERIFICATION_CODE_INVALID");
    }
    const user = await User.findOneAndUpdate(
      { _id: record.userId, email: record.email },
      { $set: { isVerified: true } },
      { new: true }
    );
    if (!user) throw new ServerError(404, "Account not found.", undefined, "ACCOUNT_NOT_FOUND");
    // Single use: the record is consumed so the same code cannot confirm twice.
    await EmailVerification.deleteOne({ _id: record._id });

    logEvent("info", "auth.email_verified", { requestId, userId: String(user._id) });

    const { access_token, refresh_token } = await generateTokens(user._id.toString(), req);
    res.json({ message: "Email confirmed successfully.", _id: user._id, name: user.name, email: user.email, role: user.role, access_token, refresh_token });
});

export const resendVerification = asyncHandler(async (req, res) => {
    const requestId = req.requestId;
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!email) throw new ServerError(400, "Please provide your email address.", undefined, "VALIDATION_FAILED");

    const user = await User.findOne({ email });
    const isPendingPasswordAccount = Boolean(
      user && user.authProviders.includes("password") && !user.isVerified
    );

    if (!isPendingPasswordAccount) {
      // Unknown, Google-only and already-confirmed addresses all get the same answer.
      logEvent("info", "auth.resend_skipped", {
        requestId,
        reason: !user
          ? "unknown_email"
          : user.isVerified
            ? "already_verified"
            : "not_a_password_account",
      });
      res.json({ message: RESEND_GENERIC_MESSAGE });
      return;
    }

    const delivery = await issueVerificationCode(
      { _id: user!._id, name: user!.name, email },
      requestId
    );

    if (!delivery.ok) {
      logEvent("error", "auth.resend_email_failed", {
        requestId,
        mailCode: delivery.code,
        userId: String(user!._id),
      });

      res.status(503).json({
        message: "We could not send the confirmation email. Please try again later.",
        code: "EMAIL_DELIVERY_FAILED",
        emailSent: false,
        canResend: true,
        requestId,
      });
      return;
    }

    logEvent("info", "auth.resend_sent", { requestId, userId: String(user!._id) });
    res.json({ message: RESEND_GENERIC_MESSAGE });
});


export const forgotPassword = asyncHandler(async (req, res, next) => {
  const requestId = req.requestId;
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email) throw new ServerError(400, "Please provide an email address", undefined, "VALIDATION_FAILED");

  const user = await User.findOne({ email });
  if (!user) {
    res.status(200).json({ message: "If that email exists, an OTP has been sent." });
    return;
  }

  const smtpConfigured = isMailConfigured();
  const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });

  // Save OTP
  await PasswordReset.deleteMany({ email }); // Clear previous
  await PasswordReset.create({
    email,
    otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  });

  if (smtpConfigured) {
    const delivery = await sendOTP(email, user.name, otp, { requestId });
    if (!delivery.ok) {
      logEvent("error", "auth.password_reset_email_failed", {
        requestId,
        mailCode: delivery.code,
        userId: String(user._id),
      });
      throw new ServerError(
        500,
        "Email could not be sent. Try again later.",
        undefined,
        "EMAIL_DELIVERY_FAILED"
      );
    }
  } else if (env.DEV) {
    logEvent("warn", "auth.password_reset_smtp_missing_dev", { requestId });
  } else {
    throw new ServerError(
      503,
      "Password reset email is not configured. Please contact an administrator.",
      undefined,
      "MAIL_NOT_CONFIGURED"
    );
  }

  await logActivity(user._id, "OTP_REQUEST", req.ip, req.headers['user-agent']);

  res.status(200).json({ message: "Enter the reset code sent to your email." });
});

export const verifyOTP = asyncHandler(async (req, res, next) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";

  if (!email || !/^\d{6}$/.test(otp)) throw new ServerError(400, "Enter the 6-digit verification code.");
  const resetRecord = await PasswordReset.findOne({ email });
  if (!resetRecord) throw new ServerError(400, "OTP expired or invalid");

  if (resetRecord.attempts >= 5) {
    await PasswordReset.deleteOne({ email });
    throw new ServerError(400, "Maximum attempts reached. Please request a new OTP.");
  }

  if (resetRecord.otp !== otp) {
    resetRecord.attempts += 1;
    await resetRecord.save();
    throw new ServerError(400, "Invalid OTP");
  }

  res.json({ message: "OTP verified successfully", token: otp }); // In a real app, generate a temporary reset token instead of passing OTP back
});

export const resetPassword = asyncHandler(async (req, res, next) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";
  const password = req.body?.password;

  const resetRecord = await PasswordReset.findOne({ email, otp });
  if (!resetRecord) throw new ServerError(400, "Invalid or expired request");

  const user = await User.findOne({ email });
  if (!user) throw new ServerError(404, "User not found");

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(password, salt);
  
  if (!user.authProviders.includes("password")) {
    user.authProviders.push("password");
  }
  
  await user.save();
  await PasswordReset.deleteOne({ email });

  // Invalidate all existing sessions
  await Session.deleteMany({ userId: user._id });

  await logActivity(user._id, "PASSWORD_RESET", req.ip, req.headers['user-agent']);

  res.json({ message: "Your password has been successfully reset. You can now login." });
});


export const me = asyncHandler(async (req, res) => {
  const userId = req.userId;

  if (
    typeof userId !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(userId)
  ) {
    res.status(401).json({
      message: "Invalid user session. Please sign in again.",
    });
    return;
  }

  const user = await User.findById(userId).select("name username email bio role lists isActive updatedAt");

  if (!user) {
    res.status(401).json({
      message: "User no longer exists. Please sign in again.",
    });
    return;
  }

  if (!user.isActive) {
    res.status(403).json({
      message: "Your account is inactive.",
    });
    return;
  }

  res.json({
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: avatarUrl(req.get("host"), user),
      username: user.username,
      bio: user.bio,
      role: user.role,
      list: user.lists,
    },
  });
});

// Legacy / Google Auth Methods
export const tokenRefresh = asyncHandler((req, res, next) => {
  const { token } = req.body;
  const decoded = <JWTPayload>jwt.verify(token, env.JWT_REFRESH_SECRET);
  const access_token = jwt.sign({ _id: decoded._id }, env.JWT_SECRET, {
    expiresIn: "30m",
  });
  res.json({ access_token });
});

export const logout = asyncHandler(async (req, res, next) => {
  const { refresh_token } = req.body;
  
  await Token.deleteOne({ token: refresh_token });
  await Session.deleteOne({ refreshToken: refresh_token });
  
  res.json({ message: "logged out succesfully" });
});

export const googleAuthDirect = asyncHandler(async (req, res, next) => {
  const requestId = req.requestId;
  const { access_token, credential } = req.body;

  if (!access_token && !credential) {
    return next(new ServerError(400, "Access token or credential missing", undefined, "GOOGLE_CREDENTIAL_MISSING"));
  }

  let user: any = null;

  if (credential) {
    const googleClient = getGoogleClient();
    const clientId = getGoogleClientId();

    if (!googleClient || !clientId) {
      // Refuse rather than verify against a placeholder audience. The ID token is
      // never decoded or trusted without a configured client ID.
      logEvent("warn", "auth.google_not_configured", { requestId });
      return next(new ServerError(503, GOOGLE_UNAVAILABLE_MESSAGE, undefined, "GOOGLE_NOT_CONFIGURED"));
    }

    try {
      const ticket = await googleClient.verifyIdToken({
          idToken: credential,
          audience: clientId,
      });
      const payload = ticket.getPayload();

      if (!payload || !payload.email) {
        return next(new ServerError(401, "Invalid Google credential payload", undefined, "GOOGLE_PAYLOAD_INVALID"));
      }

      // Only a Google-verified address may be used to sign in or link an account.
      if (payload.email_verified !== true) {
        logEvent("warn", "auth.google_email_unverified", { requestId });
        return next(new ServerError(401, "We could not verify that Google account.", undefined, "GOOGLE_EMAIL_UNVERIFIED"));
      }

      user = {
        email: payload.email.trim().toLowerCase(),
        name: payload.name,
        picture: payload.picture
      };
    } catch (err) {
      logEvent("warn", "auth.google_verification_failed", {
        requestId,
        reason: (err as Error)?.message,
      });
      return next(new ServerError(401, "Failed to verify Google credential", undefined, "GOOGLE_VERIFICATION_FAILED"));
    }
  } else {
    // Fetch using access_token
    user = await axios
      .get(`https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${access_token}`)
      .then((res) => res.data)
      .catch((error) => {
        logEvent("warn", "auth.google_access_token_failed", { requestId });
        throw new ServerError(401, "Invalid access token", undefined, "GOOGLE_ACCESS_TOKEN_INVALID");
      });

    if (!user?.email || typeof user.email !== "string") {
      return next(new ServerError(401, "Invalid access token", undefined, "GOOGLE_ACCESS_TOKEN_INVALID"));
    }

    user.email = user.email.trim().toLowerCase();
  }

  let isUser: any = await User.findOne({ email: user.email });
  if (!isUser) {
    const temp = new User({
      name: user.name,
      email: user.email,
      authProviders: ["google"],
      isVerified: true,
      avatar:
        user.picture ??
        `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.name)}`,
      lists: [
        {
          name: "Reading list",
          posts: [],
          images: [],
        },
      ],
    });
    isUser = await temp.save();
  } else {
    if (!isUser.authProviders.includes("google")) {
      isUser.authProviders.push("google");
      await isUser.save();
    }
  }

  logEvent("info", "auth.google_sign_in", { requestId, userId: String(isUser._id) });

  const access_token_server = jwt.sign({ _id: isUser._id }, env.JWT_SECRET, {
    expiresIn: "30m",
  });
  const refresh_token_server = jwt.sign(
    { _id: isUser._id },
    env.JWT_REFRESH_SECRET
  );
  const refToken = new Token({
    token: refresh_token_server,
  });
  await refToken.save();
  
  res.json({
    _id: isUser._id,
    name: isUser.name,
    email: isUser.email,
    role: isUser.role,
    avatar: isUser.avatar,
    lists: isUser.lists,
    access_token: access_token_server,
    refresh_token: refresh_token_server
  });
});
