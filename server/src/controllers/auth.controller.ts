import asyncHandler from "express-async-handler";
import axios from "axios";
import User from "../models/user";
import jwt from "jsonwebtoken";
import qs from "qs";
import env from "../utils/envalid";
import { OAuth2Client } from "google-auth-library";
import Token from "../models/token";
import Session from "../models/session";
import PasswordReset from "../models/password_reset";
import ActivityLog from "../models/activity_log";
import { JWTPayload } from "../middlewares/auth";
import ServerError from "../utils/ServerError";
import bcrypt from "bcryptjs";
import { avatarUrl } from "../utils/avatarUrl";
import otpGenerator from "otp-generator";
import { sendOTP, sendEmailVerification } from "../utils/mailer";
import EmailVerification from "../models/email_verification";

// Utility to log activity
const logActivity = async (userId: string | any, action: string, ipAddress?: string, deviceInfo?: string, status: string = 'SUCCESS', details?: string) => {
  try {
    await ActivityLog.create({ userId, action, ipAddress, deviceInfo, status, details });
  } catch (err) {
    console.error("Failed to log activity:", err);
  }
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
  const { name, email, password, confirmPassword } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!name || !normalizedEmail || !password) {
    throw new ServerError(400, "Please provide all required fields");
  }
  if (typeof confirmPassword !== "string" || password !== confirmPassword) {
    throw new ServerError(400, "Passwords do not match");
  }

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    if (existingUser.authProviders.includes("google") && !existingUser.authProviders.includes("password")) {
      res.status(400);
      throw new Error("This email is already registered using Google Sign-In. Please login with Google or use the Forgot Password option to create a password.");
    }
    res.status(400);
    throw new Error("An account with this email already exists. Please login.");
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    authProviders: ["password"],
    isVerified: false,
    avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
    lists: [{ name: "Reading list", posts: [], images: [] }]
  });

  const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
  await EmailVerification.findOneAndUpdate(
    { userId: user._id },
    { email: normalizedEmail, code: otp, attempts: 0, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
    { upsert: true, new: true }
  );
  const sent = await sendEmailVerification(normalizedEmail, name, otp);
  if (!sent) {
    await User.deleteOne({ _id: user._id });
    await EmailVerification.deleteOne({ userId: user._id });
    throw new ServerError(503, "We could not send the confirmation email. Please try again later.");
  }

  await logActivity(user._id, "REGISTER", req.ip, req.headers['user-agent']);

  res.status(201).json({
    message: "Confirmation code sent. Check your email to activate your account.",
    email: user.email,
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
    const { email, otp } = req.body;
    if (typeof email !== "string" || typeof otp !== "string" || !email.trim() || !/^\d{6}$/.test(otp)) {
      throw new ServerError(400, "Enter the 6-digit confirmation code.");
    }
    const record = await EmailVerification.findOne({ email: email.trim().toLowerCase() });
    if (!record || record.expiresAt <= new Date()) {
      throw new ServerError(400, "Confirmation code expired. Please create the account again.");
    }
    if (record.attempts >= 5) throw new ServerError(429, "Too many attempts. Please create the account again.");
    if (record.code !== otp) {
      await EmailVerification.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
      throw new ServerError(400, "Invalid confirmation code.");
    }
    const user = await User.findOneAndUpdate(
      { _id: record.userId, email: record.email },
      { $set: { isVerified: true } },
      { new: true }
    );
    if (!user) throw new ServerError(404, "Account not found.");
    await EmailVerification.deleteOne({ _id: record._id });
    const { access_token, refresh_token } = await generateTokens(user._id.toString(), req);
    res.json({ message: "Email confirmed successfully.", _id: user._id, name: user.name, email: user.email, role: user.role, access_token, refresh_token });
});

export const resendVerification = asyncHandler(async (req, res) => {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!email) throw new ServerError(400, "Please provide your email address.");

    const user = await User.findOne({ email });
    if (!user || !user.authProviders.includes("password") || user.isVerified) {
      throw new ServerError(400, "This account does not need email confirmation.");
    }

    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      specialChars: false,
      lowerCaseAlphabets: false,
    });
    await EmailVerification.findOneAndUpdate(
      { userId: user._id },
      { email, code: otp, attempts: 0, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
      { upsert: true, new: true }
    );

    const sent = await sendEmailVerification(email, user.name, otp);
    if (!sent) throw new ServerError(503, "We could not send the confirmation email. Please try again later.");

    res.json({ message: "A new confirmation code was sent." });
});

export const forgotPassword = asyncHandler(async (req, res, next) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email) throw new ServerError(400, "Please provide an email address");

  const user = await User.findOne({ email });
  if (!user) {
    res.status(200).json({ message: "If that email exists, an OTP has been sent." });
    return;
  }

  const smtpConfigured = Boolean(env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS);
  const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false });
  
  // Save OTP
  await PasswordReset.deleteMany({ email }); // Clear previous
  await PasswordReset.create({
    email,
    otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  });

  if (smtpConfigured) {
    const sent = await sendOTP(email, user.name, otp);
    if (!sent) {
      throw new ServerError(500, "Email could not be sent. Try again later.");
    }
  } else if (env.DEV) {
    console.warn(`SMTP is not configured. Development password reset OTP for ${email}: ${otp}`);
  } else {
    throw new ServerError(503, "Password reset email is not configured. Please contact an administrator.");
  }

  await logActivity(user._id, "OTP_REQUEST", req.ip, req.headers['user-agent']);

  res.status(200).json({ message: "Enter the reset code sent to your email." });
});

export const verifyOTP = asyncHandler(async (req, res, next) => {
  const { email, otp } = req.body;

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
  const { email, otp, password } = req.body;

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

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export const googleAuthDirect = asyncHandler(async (req, res, next) => {
  const { access_token, credential } = req.body;
  
  if (!access_token && !credential) {
    return next(new ServerError(400, "Access token or credential missing"));
  }

  let user: any = null;

  if (credential) {
    if (!env.GOOGLE_CLIENT_ID) {
      return next(new ServerError(500, "Server misconfiguration: GOOGLE_CLIENT_ID is missing"));
    }
    
    try {
      const ticket = await client.verifyIdToken({
          idToken: credential,
          audience: env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      
      if (!payload || !payload.email) {
        return next(new ServerError(401, "Invalid Google credential payload"));
      }
      
      user = {
        email: payload.email,
        name: payload.name,
        picture: payload.picture
      };
    } catch (err) {
      console.error("Google verify error:", err);
      return next(new ServerError(401, "Failed to verify Google credential"));
    }
  } else {
    // Fetch using access_token
    user = await axios
      .get(`https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${access_token}`)
      .then((res) => res.data)
      .catch((error) => {
        console.error(`Failed to fetch user`, error);
        throw new ServerError(401, "Invalid access token");
      });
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
