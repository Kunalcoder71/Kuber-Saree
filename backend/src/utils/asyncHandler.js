/**
 * Wraps an async route handler / controller and forwards any
 * rejected promise to Express's error-handling middleware.
 */
export const asyncHandler = (requestHandler) => (req, res, next) => {
  Promise.resolve(requestHandler(req, res, next)).catch(next);
};
