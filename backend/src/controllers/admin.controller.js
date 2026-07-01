import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as adminService from "../services/admin.service.js";

export const getAllUsersController = asyncHandler(async (req, res) => {
  const result = await adminService.getAllUsers(req.query);
  return res.status(200).json(new ApiResponse(200, result, "Users fetched"));
});

export const getUserByIdController = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);
  return res.status(200).json(new ApiResponse(200, user, "User fetched"));
});

export const updateUserStatusController = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserStatus(req.params.id, req.body.isActive);
  return res.status(200).json(new ApiResponse(200, user, "User status updated"));
});

export const updateUserRoleController = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserRole(req.params.id, req.body.role);
  return res.status(200).json(new ApiResponse(200, user, "User role updated"));
});

export const getDashboardStatsController = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  return res.status(200).json(new ApiResponse(200, stats, "Dashboard stats fetched"));
});

export const getRevenueTrendController = asyncHandler(async (req, res) => {
  const days = req.query.days ? parseInt(req.query.days, 10) : 30;
  const trend = await adminService.getRevenueTrend(days);
  return res.status(200).json(new ApiResponse(200, trend, "Revenue trend fetched"));
});
