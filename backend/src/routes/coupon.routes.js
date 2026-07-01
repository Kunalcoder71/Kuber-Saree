import { Router } from "express";
import {
  createCouponController,
  getAllCouponsController,
  getCouponByIdController,
  updateCouponController,
  deleteCouponController,
} from "../controllers/coupon.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createCouponSchema, updateCouponSchema } from "../validators/coupon.validator.js";

const router = Router();

router.use(verifyJWT, authorizeRoles("admin"));

router.post("/", validate(createCouponSchema), createCouponController);
router.get("/", getAllCouponsController);
router.get("/:id", getCouponByIdController);
router.patch("/:id", validate(updateCouponSchema), updateCouponController);
router.delete("/:id", deleteCouponController);

export default router;
