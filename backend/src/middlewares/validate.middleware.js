import { ApiError } from "../utils/ApiError.js";

/**
 * Validates req.body/params/query against a Zod schema.
 * Usage: router.post('/', validate(registerSchema), controller)
 */
export const validate = (schema, source = "body") => (req, _res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    const errors = result.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`);
    throw new ApiError(400, "Validation failed", errors);
  }

  req[source] = result.data;
  next();
};
