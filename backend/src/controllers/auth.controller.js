import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import * as authService from "../services/auth.service.js";
import {
  accessTokenCookieOptions,
  refreshTokenCookieOptions,
  cookieOptions,
} from "../utils/jwtUtils.js";

export const registerController = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { email: user.email },
        "Registration successful. Please verify your email with the OTP sent to you."
      )
    );
});

export const verifyEmailController = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmailOTP(req.body);
  return res.status(200).json(new ApiResponse(200, { email: user.email }, "Email verified successfully"));
});

export const resendOTPController = asyncHandler(async (req, res) => {
  await authService.resendVerificationOTP(req.body.email);
  return res.status(200).json(new ApiResponse(200, null, "A new OTP has been sent to your email"));
});

export const loginController = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);

  return res
    .status(200)
    .cookie("accessToken", accessToken, accessTokenCookieOptions)
    .cookie("refreshToken", refreshToken, refreshTokenCookieOptions)
    .json(new ApiResponse(200, { user, accessToken }, "Logged in successfully"));
});

export const logoutController = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user._id);

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, null, "Logged out successfully"));
});

export const refreshTokenController = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

  const { accessToken, refreshToken, user } = await authService.refreshAccessToken(incomingRefreshToken);

  return res
    .status(200)
    .cookie("accessToken", accessToken, accessTokenCookieOptions)
    .cookie("refreshToken", refreshToken, refreshTokenCookieOptions)
    .json(new ApiResponse(200, { accessToken, user: { _id: user._id, role: user.role } }, "Token refreshed"));
});

export const forgotPasswordController = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body.email);
  return res
    .status(200)
    .json(new ApiResponse(200, null, "If an account exists with this email, a reset link has been sent"));
});

export const resetPasswordController = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const { email } = req.query;

  if (!email) throw new ApiError(400, "Email is required");

  await authService.resetPassword({ token, password, email });
  return res.status(200).json(new ApiResponse(200, null, "Password reset successfully. Please log in."));
});

export const changePasswordController = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body);
  return res.status(200).json(new ApiResponse(200, null, "Password changed successfully"));
});

export const getCurrentUserController = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user, "Current user fetched"));
});
