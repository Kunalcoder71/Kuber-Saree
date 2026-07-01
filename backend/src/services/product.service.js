import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { Category } from "../models/category.model.js";
import { Review } from "../models/review.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getPagination } from "../utils/helpers.js";
import {
  uploadMultipleToCloudinary,
  deleteFromCloudinary,
  deleteMultipleFromCloudinary,
} from "./upload.service.js";

const SORT_MAP = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  newest: { createdAt: -1 },
  rating: { rating: -1 },
  popular: { numReviews: -1 },
};

export const listProducts = async (query) => {
  const { page, limit, category, search, minPrice, maxPrice, fabric, color, occasion, sort, featured } = query;
  const { pageNum, limitNum, skip } = getPagination(page, limit);

  const filter = { isActive: true };

  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (cat) filter.category = cat._id;
    else return { products: [], total: 0, page: pageNum, pages: 0 };
  }

  if (search) {
    filter.$text = { $search: search };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  if (fabric) filter.fabric = new RegExp(fabric, "i");
  if (color) filter.color = new RegExp(color, "i");
  if (occasion) filter.occasion = occasion;
  if (featured) filter.isFeatured = true;

  const sortOption = SORT_MAP[sort] || { createdAt: -1 };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    limit: limitNum,
  };
};

export const getProductBySlug = async (slug) => {
  const product = await Product.findOne({ slug, isActive: true }).populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

export const getProductById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, "Invalid product ID");
  const product = await Product.findById(id).populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

export const getSimilarProducts = async (product, limit = 4) => {
  return Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .limit(limit)
    .populate("category", "name slug");
};

export const createProduct = async (data, files) => {
  if (!mongoose.Types.ObjectId.isValid(data.category)) {
    const category = await Category.findOne({ slug: data.category });
    if (!category) throw new ApiError(404, "Category not found");
    data.category = category._id;
  } else {
    const category = await Category.findById(data.category);
    if (!category) throw new ApiError(404, "Category not found");
  }

  if (!files || files.length === 0) {
    throw new ApiError(400, "At least one product image is required");
  }

  const uploadedImages = await uploadMultipleToCloudinary(files, "kuber-saree/products");

  const product = await Product.create({ ...data, images: uploadedImages });
  return product;
};

export const updateProduct = async (id, data, files) => {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");

  if (data.category) {
    if (!mongoose.Types.ObjectId.isValid(data.category)) {
      const category = await Category.findOne({ slug: data.category });
      if (!category) throw new ApiError(404, "Category not found");
      data.category = category._id;
    } else {
      const category = await Category.findById(data.category);
      if (!category) throw new ApiError(404, "Category not found");
    }
  }

  if (files && files.length > 0) {
    const uploadedImages = await uploadMultipleToCloudinary(files, "kuber-saree/products");
    // delete old images
    await deleteMultipleFromCloudinary(product.images.map((img) => img.publicId));
    product.images = uploadedImages;
  }

  Object.assign(product, data);
  await product.save();
  return product;
};

export const deleteProduct = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");

  await deleteMultipleFromCloudinary(product.images.map((img) => img.publicId));
  await Review.deleteMany({ product: id });
  await product.deleteOne();
};

export const removeProductImage = async (id, publicId) => {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");

  if (product.images.length <= 1) {
    throw new ApiError(400, "Product must have at least one image");
  }

  product.images = product.images.filter((img) => img.publicId !== publicId);
  await deleteFromCloudinary(publicId);
  await product.save();
  return product;
};

export const checkStockAvailability = async (productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, "Product not found");
  if (product.stock < quantity) {
    throw new ApiError(400, `Only ${product.stock} unit(s) of "${product.name}" available in stock`);
  }
  return product;
};
