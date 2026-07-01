import { User } from "../models/user.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadBufferToCloudinary, deleteFromCloudinary } from "./upload.service.js";

export const updateProfile = async (userId, updates) => {
  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

export const updateAvatar = async (userId, file) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const result = await uploadBufferToCloudinary(file.buffer, "kuber-saree/avatars");

  // delete old avatar if exists
  if (user.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId);
  }

  user.avatar = { url: result.url, publicId: result.publicId };
  await user.save({ validateBeforeSave: false });
  return user;
};

// ---------- Addresses ----------

export const addAddress = async (userId, addressData) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  if (addressData.isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  user.addresses.push(addressData);
  await user.save();
  return user.addresses;
};

export const updateAddress = async (userId, addressId, updates) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const address = user.addresses.id(addressId);
  if (!address) throw new ApiError(404, "Address not found");

  if (updates.isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  Object.assign(address, updates);
  await user.save();
  return user.addresses;
};

export const deleteAddress = async (userId, addressId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const address = user.addresses.id(addressId);
  if (!address) throw new ApiError(404, "Address not found");

  const wasDefault = address.isDefault;
  address.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return user.addresses;
};

// ---------- Wishlist ----------

export const toggleWishlist = async (userId, productId) => {
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");

  const user = await User.findById(userId);
  const index = user.wishlist.findIndex((id) => id.toString() === productId);

  let added;
  if (index > -1) {
    user.wishlist.splice(index, 1);
    added = false;
  } else {
    user.wishlist.push(productId);
    added = true;
  }

  await user.save({ validateBeforeSave: false });
  return { wishlist: user.wishlist, added };
};

export const getWishlist = async (userId) => {
  const user = await User.findById(userId).populate({
    path: "wishlist",
    match: { isActive: true },
    populate: { path: "category", select: "name slug" },
  });
  if (!user) throw new ApiError(404, "User not found");
  return user.wishlist;
};
