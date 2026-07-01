import { Router } from "express";
import {
  createCategoryController,
  getAllCategoriesController,
  getCategoryBySlugController,
  updateCategoryController,
  deleteCategoryController,
} from "../controllers/category.controller.js";
import { verifyJWT, attachUserIfPresent } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createCategorySchema, updateCategorySchema } from "../validators/category.validator.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public
router.get("/", attachUserIfPresent, getAllCategoriesController);
router.get("/:slug", getCategoryBySlugController);

// Admin only
router.post(
  "/",
  verifyJWT,
  authorizeRoles("admin"),
  upload.single("image"),
  validate(createCategorySchema),
  createCategoryController
);
router.patch(
  "/:id",
  verifyJWT,
  authorizeRoles("admin"),
  upload.single("image"),
  validate(updateCategorySchema),
  updateCategoryController
);
router.delete("/:id", verifyJWT, authorizeRoles("admin"), deleteCategoryController);

export default router;
