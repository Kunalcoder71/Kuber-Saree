import { Router } from "express";
import {
  getCartController,
  addToCartController,
  updateCartItemController,
  removeCartItemController,
  clearCartController,
  applyCouponController,
  removeCouponController,
} from "../controllers/cart.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { addToCartSchema, updateCartItemSchema, applyCouponSchema } from "../validators/cart.validator.js";

const router = Router();

router.use(verifyJWT);

router.get("/", getCartController);
router.post("/items", validate(addToCartSchema), addToCartController);
router.patch("/items/:productId", validate(updateCartItemSchema), updateCartItemController);
router.delete("/items/:productId", removeCartItemController);
router.delete("/", clearCartController);

router.post("/coupon", validate(applyCouponSchema), applyCouponController);
router.delete("/coupon", removeCouponController);

export default router;
