import { ApiError } from "../utils/ApiError.js";
import { logger } from "../utils/logger.js";

/**
 * Converts known error types (Mongoose, JWT, Multer, etc.) into ApiError
 * so the response shape stays consistent.
 */
const normalizeError = (err) => {
  if (err instanceof ApiError) return err;

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return new ApiError(400, "Validation failed", errors, err.stack);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return new ApiError(409, `${field} already exists`, [], err.stack);
  }

  // Mongoose invalid ObjectId
  if (err.name === "CastError") {
    return new ApiError(400, `Invalid ${err.path}: ${err.value}`, [], err.stack);
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return new ApiError(401, "Invalid token", [], err.stack);
  }
  if (err.name === "TokenExpiredError") {
    return new ApiError(401, "Token expired", [], err.stack);
  }

  // Multer file size / type errors
  if (err.name === "MulterError") {
    return new ApiError(400, err.message, [], err.stack);
  }

  // Fallback
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  return new ApiError(statusCode, message, err.errors || [], err.stack);
};

export const errorHandler = (err, req, res, _next) => {
  const error = normalizeError(err);

  if (error.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -`, error.message, error.stack);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} -`, error.message);
  }

  return res.status(error.statusCode).json({
    success: false,
    message: error.message,
    errors: error.errors,
    data: null,
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
};

export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};
