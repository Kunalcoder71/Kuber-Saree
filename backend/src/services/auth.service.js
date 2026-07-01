import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwtUtils.js";
import { generateOTP, generateRandomToken, hashToken } from "../utils/helpers.js";
import { sendEmail } from "../utils/sendEmail.js";

const OTP_VALIDITY_MS = 10 * 60 * 1000; // 10 minutes
const RESET_TOKEN_VALIDITY_MS = 30 * 60 * 1000; // 30 minutes

export const registerUser = async ({ name, email, phone, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const otp = generateOTP();

  const user = await User.create({
    name,
    email,
    phone,
    password,
    emailVerificationOTP: otp,
    emailVerificationExpiry: new Date(Date.now() + OTP_VALIDITY_MS),
  });

  await sendEmail({
    to: user.email,
    subject: "Verify your Kuber Saree account",
    html: `<p>Hi ${user.name},</p><p>Your verification code is <b>${otp}</b>. It is valid for 10 minutes.</p>`,
  });

  return user;
};

export const verifyEmailOTP = async ({ email, otp }) => {
  const user = await User.findOne({ email }).select("+emailVerificationOTP +emailVerificationExpiry");
  if (!user) throw new ApiError(404, "User not found");

  if (user.isEmailVerified) {
    return user; // already verified, idempotent
  }

  if (!user.emailVerificationOTP || user.emailVerificationOTP !== otp) {
    throw new ApiError(400, "Invalid OTP");
  }
  if (user.emailVerificationExpiry < new Date()) {
    throw new ApiError(400, "OTP has expired. Please request a new one.");
  }

  user.isEmailVerified = true;
  user.emailVerificationOTP = undefined;
  user.emailVerificationExpiry = undefined;
  await user.save();

  return user;
};

export const resendVerificationOTP = async (email) => {
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "User not found");
  if (user.isEmailVerified) throw new ApiError(400, "Email is already verified");

  const otp = generateOTP();
  user.emailVerificationOTP = otp;
  user.emailVerificationExpiry = new Date(Date.now() + OTP_VALIDITY_MS);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: "Your new verification code - Kuber Saree",
    html: `<p>Your new verification code is <b>${otp}</b>. It is valid for 10 minutes.</p>`,
  });
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password +refreshToken");
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isMatch = await user.isPasswordCorrect(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated. Contact support.");
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  const safeUser = await User.findById(user._id);
  return { user: safeUser, accessToken, refreshToken };
};

export const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token missing. Please log in again.");
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch (_error) {
    throw new ApiError(401, "Invalid or expired refresh token. Please log in again.");
  }

  const user = await User.findById(decoded._id).select("+refreshToken");
  if (!user || user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is invalid or has been revoked");
  }

  const accessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  user.refreshToken = newRefreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken: newRefreshToken, user };
};

export const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
};

export const requestPasswordReset = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Avoid leaking which emails exist
    return;
  }

  const rawToken = generateRandomToken();
  user.passwordResetToken = hashToken(rawToken);
  user.passwordResetExpiry = new Date(Date.now() + RESET_TOKEN_VALIDITY_MS);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${rawToken}&email=${encodeURIComponent(email)}`;

  await sendEmail({
    to: user.email,
    subject: "Reset your Kuber Saree password",
    html: `<p>Hi ${user.name},</p><p>Click the link below to reset your password. This link is valid for 30 minutes.</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you didn't request this, please ignore this email.</p>`,
  });
};

export const resetPassword = async ({ token, password, email }) => {
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    email,
    passwordResetToken: hashedToken,
    passwordResetExpiry: { $gt: new Date() },
  }).select("+passwordResetToken +passwordResetExpiry");

  if (!user) {
    throw new ApiError(400, "Password reset token is invalid or has expired");
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpiry = undefined;
  user.refreshToken = undefined; // force re-login everywhere
  await user.save();
};

export const changePassword = async (userId, { oldPassword, newPassword }) => {
  const user = await User.findById(userId).select("+password");
  if (!user) throw new ApiError(404, "User not found");

  const isMatch = await user.isPasswordCorrect(oldPassword);
  if (!isMatch) throw new ApiError(400, "Current password is incorrect");

  user.password = newPassword;
  await user.save();
};
