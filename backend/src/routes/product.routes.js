import { Router } from "express";
import {
  listProductsController,
  getProductBySlugController,
  getProductByIdController,
  createProductController,
  updateProductController,
  deleteProductController,
  removeProductImageController,
} from "../controllers/product.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createProductSchema, updateProductSchema, productQuerySchema } from "../validators/product.validator.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public
router.get("/", validate(productQuerySchema, "query"), listProductsController);
router.get("/slug/:slug", getProductBySlugController);

// Admin only
router.get("/:id", verifyJWT, authorizeRoles("admin"), getProductByIdController);

router.post(
  "/",
  verifyJWT,
  authorizeRoles("admin"),
  upload.array("images", 6),
  validate(createProductSchema),
  createProductController
);

router.patch(
  "/:id",
  verifyJWT,
  authorizeRoles("admin"),
  upload.array("images", 6),
  validate(updateProductSchema),
  updateProductController
);

router.delete("/:id", verifyJWT, authorizeRoles("admin"), deleteProductController);
router.patch("/:id/remove-image", verifyJWT, authorizeRoles("admin"), removeProductImageController);

export default router;
