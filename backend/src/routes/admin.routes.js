import { Router } from "express";
import {
  getAllUsersController,
  getUserByIdController,
  updateUserStatusController,
  updateUserRoleController,
  getDashboardStatsController,
  getRevenueTrendController,
} from "../controllers/admin.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.use(verifyJWT, authorizeRoles("admin"));

router.get("/dashboard", getDashboardStatsController);
router.get("/dashboard/revenue-trend", getRevenueTrendController);

router.get("/users", getAllUsersController);
router.get("/users/:id", getUserByIdController);
router.patch("/users/:id/status", updateUserStatusController);
router.patch("/users/:id/role", updateUserRoleController);

export default router;
