import { ApiError } from "../utils/ApiError.js";

/**
 * Restricts route access to the given roles.
 * Must be used after verifyJWT.
 *
 * Usage: router.delete('/:id', verifyJWT, authorizeRoles('admin'), handler)
 */
export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized request. Please log in.");
  }
  if (!allowedRoles.includes(req.user.role)) {
    throw new ApiError(403, "You do not have permission to perform this action");
  }
  next();
};
