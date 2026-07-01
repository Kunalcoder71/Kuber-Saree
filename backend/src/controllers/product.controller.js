import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import * as productService from "../services/product.service.js";

export const listProductsController = asyncHandler(async (req, res) => {
  const result = await productService.listProducts(req.query);
  return res.status(200).json(new ApiResponse(200, result, "Products fetched"));
});

export const getProductBySlugController = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);
  const similar = await productService.getSimilarProducts(product);
  return res.status(200).json(new ApiResponse(200, { product, similar }, "Product fetched"));
});

export const getProductByIdController = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  return res.status(200).json(new ApiResponse(200, product, "Product fetched"));
});

export const createProductController = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body, req.files);
  return res.status(201).json(new ApiResponse(201, product, "Product created successfully"));
});

export const updateProductController = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body, req.files);
  return res.status(200).json(new ApiResponse(200, product, "Product updated successfully"));
});

export const deleteProductController = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  return res.status(200).json(new ApiResponse(200, null, "Product deleted successfully"));
});

export const removeProductImageController = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) throw new ApiError(400, "publicId is required");
  const product = await productService.removeProductImage(req.params.id, publicId);
  return res.status(200).json(new ApiResponse(200, product, "Image removed successfully"));
});
