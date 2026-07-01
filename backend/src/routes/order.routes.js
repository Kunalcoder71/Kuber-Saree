import { Router } from "express";
import {
  createOrderController,
  verifyPaymentController,
  paymentFailedController,
  getMyOrdersController,
  getOrderByIdController,
  cancelOrderController,
  getAllOrdersController,
  updateOrderStatusController,
  getOrderStatsController,
} from "../controllers/order.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createOrderSchema,
  verifyPaymentSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
} from "../validators/order.validator.js";

const router = Router();

router.use(verifyJWT);

// Customer routes
router.post("/", validate(createOrderSchema), createOrderController);
router.post("/verify-payment", validate(verifyPaymentSchema), verifyPaymentController);
router.post("/payment-failed", paymentFailedController);
router.get("/my-orders", getMyOrdersController);

// Admin routes (declared before "/:id" to avoid being shadowed)
router.get("/admin/stats", authorizeRoles("admin"), getOrderStatsController);
router.get("/", authorizeRoles("admin"), getAllOrdersController);
router.patch("/:id/status", authorizeRoles("admin"), validate(updateOrderStatusSchema), updateOrderStatusController);

// Customer routes with params (declared last)
router.get("/:id", getOrderByIdController);
router.post("/:id/cancel", validate(cancelOrderSchema), cancelOrderController);

export default router;
