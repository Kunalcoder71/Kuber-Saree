import { Router } from "express";
import {
  registerController,
  verifyEmailController,
  resendOTPController,
  loginController,
  logoutController,
  refreshTokenController,
  forgotPasswordController,
  resetPasswordController,
  changePasswordController,
  getCurrentUserController,
} from "../controllers/auth.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  verifyOTPSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from "../validators/auth.validator.js";
import { authLimiter } from "../middlewares/rateLimiter.middleware.js";

const router = Router();

// Public routes
router.post("/register", authLimiter, validate(registerSchema), registerController);
router.post("/verify-email", authLimiter, validate(verifyOTPSchema), verifyEmailController);
router.post("/resend-otp", authLimiter, resendOTPController);
router.post("/login", authLimiter, validate(loginSchema), loginController);
router.post("/refresh-token", refreshTokenController);
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), forgotPasswordController);
router.post("/reset-password", authLimiter, validate(resetPasswordSchema), resetPasswordController);

// Protected routes
router.post("/logout", verifyJWT, logoutController);
router.post("/change-password", verifyJWT, validate(changePasswordSchema), changePasswordController);
router.get("/me", verifyJWT, getCurrentUserController);

export default router;
