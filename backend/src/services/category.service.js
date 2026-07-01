import { Category } from "../models/category.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadBufferToCloudinary, deleteFromCloudinary } from "./upload.service.js";

export const createCategory = async (data, file) => {
  const existing = await Category.findOne({ name: data.name });
  if (existing) throw new ApiError(409, "Category with this name already exists");

  let image = { url: "", publicId: "" };
  if (file) {
    image = await uploadBufferToCloudinary(file.buffer, "kuber-saree/categories");
  }

  return Category.create({ ...data, image });
};

export const getAllCategories = async (includeInactive = false) => {
  const filter = includeInactive ? {} : { isActive: true };
  return Category.find(filter).sort({ displayOrder: 1, name: 1 });
};

export const getCategoryBySlug = async (slug) => {
  const category = await Category.findOne({ slug, isActive: true });
  if (!category) throw new ApiError(404, "Category not found");
  return category;
};

export const updateCategory = async (id, data, file) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found");

  if (file) {
    if (category.image?.publicId) await deleteFromCloudinary(category.image.publicId);
    const uploaded = await uploadBufferToCloudinary(file.buffer, "kuber-saree/categories");
    category.image = uploaded;
  }

  Object.assign(category, data);
  await category.save();
  return category;
};

export const deleteCategory = async (id) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found");

  const productCount = await Product.countDocuments({ category: id });
  if (productCount > 0) {
    throw new ApiError(400, `Cannot delete category with ${productCount} associated product(s)`);
  }

  if (category.image?.publicId) await deleteFromCloudinary(category.image.publicId);
  await category.deleteOne();
};
