import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as categoryService from "../services/category.service.js";

export const createCategoryController = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body, req.file);
  return res.status(201).json(new ApiResponse(201, category, "Category created successfully"));
});

export const getAllCategoriesController = asyncHandler(async (req, res) => {
  const includeInactive = req.user?.role === "admin" && req.query.all === "true";
  const categories = await categoryService.getAllCategories(includeInactive);
  return res.status(200).json(new ApiResponse(200, categories, "Categories fetched"));
});

export const getCategoryBySlugController = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryBySlug(req.params.slug);
  return res.status(200).json(new ApiResponse(200, category, "Category fetched"));
});

export const updateCategoryController = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body, req.file);
  return res.status(200).json(new ApiResponse(200, category, "Category updated successfully"));
});

export const deleteCategoryController = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  return res.status(200).json(new ApiResponse(200, null, "Category deleted successfully"));
});
