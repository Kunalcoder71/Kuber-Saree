import { Router } from "express";
import {
  createContactMessageController,
  getAllContactMessagesController,
  updateContactMessageStatusController,
  deleteContactMessageController,
} from "../controllers/contact.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { contactMessageSchema } from "../validators/contact.validator.js";
import { contactLimiter } from "../middlewares/rateLimiter.middleware.js";

const router = Router();

// Public
router.post("/", contactLimiter, validate(contactMessageSchema), createContactMessageController);

// Admin only
router.get("/", verifyJWT, authorizeRoles("admin"), getAllContactMessagesController);
router.patch("/:id/status", verifyJWT, authorizeRoles("admin"), updateContactMessageStatusController);
router.delete("/:id", verifyJWT, authorizeRoles("admin"), deleteContactMessageController);

export default router;
