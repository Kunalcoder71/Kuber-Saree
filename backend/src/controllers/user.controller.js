import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import * as userService from "../services/user.service.js";

export const updateProfileController = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  return res.status(200).json(new ApiResponse(200, user, "Profile updated successfully"));
});

export const updateAvatarController = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Avatar image is required");
  const user = await userService.updateAvatar(req.user._id, req.file);
  return res.status(200).json(new ApiResponse(200, user, "Avatar updated successfully"));
});

// ---------- Addresses ----------

export const addAddressController = asyncHandler(async (req, res) => {
  const addresses = await userService.addAddress(req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, addresses, "Address added successfully"));
});

export const updateAddressController = asyncHandler(async (req, res) => {
  const addresses = await userService.updateAddress(req.user._id, req.params.addressId, req.body);
  return res.status(200).json(new ApiResponse(200, addresses, "Address updated successfully"));
});

export const deleteAddressController = asyncHandler(async (req, res) => {
  const addresses = await userService.deleteAddress(req.user._id, req.params.addressId);
  return res.status(200).json(new ApiResponse(200, addresses, "Address deleted successfully"));
});

export const getAddressesController = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user.addresses, "Addresses fetched"));
});

// ---------- Wishlist ----------

export const toggleWishlistController = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const result = await userService.toggleWishlist(req.user._id, productId);
  return res
    .status(200)
    .json(new ApiResponse(200, result, result.added ? "Added to wishlist" : "Removed from wishlist"));
});

export const getWishlistController = asyncHandler(async (req, res) => {
  const wishlist = await userService.getWishlist(req.user._id);
  return res.status(200).json(new ApiResponse(200, wishlist, "Wishlist fetched"));
});
