import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/jwtUtils.js";
import { User } from "../models/user.model.js";

/**
 * Verifies the access token from cookies (or Authorization header)
 * and attaches the authenticated user to req.user.
 */
export const verifyJWT = asyncHandler(async (req, _res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request. Please log in.");
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(401, "Access token expired");
    }
    throw new ApiError(401, "Invalid access token");
  }

  const user = await User.findById(decoded._id).select("-password -refreshToken");
  if (!user) {
    throw new ApiError(401, "User belonging to this token no longer exists");
  }
  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated");
  }

  req.user = user;
  next();
});

/**
 * Optionally attaches req.user if a valid token is present,
 * but does not throw if absent. Useful for public routes that
 * behave slightly differently for logged-in users.
 */
export const attachUserIfPresent = asyncHandler(async (req, _res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) return next();

  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded._id).select("-password -refreshToken");
    if (user && user.isActive) req.user = user;
  } catch (_error) {
    // ignore invalid/expired tokens for optional auth
  }
  next();
});
