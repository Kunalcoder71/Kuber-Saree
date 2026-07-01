import crypto from "crypto";

/** Generate a 6-digit numeric OTP as string */
export const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

/** Generate a secure random hex token (e.g. for password reset) */
export const generateRandomToken = () => crypto.randomBytes(32).toString("hex");

/** Hash a token using sha256 (for storing reset tokens safely) */
export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

/** Generate a unique order number e.g. KS-20260615-XXXXXX */
export const generateOrderNumber = () => {
  const date = new Date();
  const datePart = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(
    date.getDate()
  ).padStart(2, "0")}`;
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KS-${datePart}-${randomPart}`;
};

/** Calculate pagination metadata */
export const getPagination = (page = 1, limit = 12) => {
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 100);
  const skip = (pageNum - 1) * limitNum;
  return { pageNum, limitNum, skip };
};
