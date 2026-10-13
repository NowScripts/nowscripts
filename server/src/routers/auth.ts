import express from "express";
import {
  googleAuthDirect,
  tokenRefresh,
  register,
  login,
  forgotPassword,
  verifyOTP,
  logout,
  resetPassword,
  me,
  verifyEmail,
  resendVerification,
} from "../controllers/auth.controller";
import { loginLimiter, forgotPasswordLimiter, otpVerifyLimiter, resendVerificationLimiter, registerLimiter } from "../middlewares/rateLimiter";
import isAuthenticated from "../middlewares/auth";

const router = express.Router();

router.get("/me", isAuthenticated, me);

router.post("/register", registerLimiter, register);
router.post("/verify-email", verifyEmail);
router.post("/resend-verification", resendVerificationLimiter, resendVerification);
router.post("/login", loginLimiter, login);
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
router.post("/verify-otp", otpVerifyLimiter, verifyOTP);
router.post("/reset-password", resetPassword);

router.post("/google/direct", googleAuthDirect);
router.route("/logout").post(logout);
router.route("/token").post(tokenRefresh);

export default router;
