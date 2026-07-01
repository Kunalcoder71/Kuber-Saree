import { Router } from "express";
import {
  updateProfileController,
  updateAvatarController,
  addAddressController,
  updateAddressController,
  deleteAddressController,
  getAddressesController,
  toggleWishlistController,
  getWishlistController,
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { updateProfileSchema } from "../validators/auth.validator.js";
import { addressSchema, updateAddressSchema } from "../validators/address.validator.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.use(verifyJWT);

// Profile
router.patch("/profile", validate(updateProfileSchema), updateProfileController);
router.patch("/avatar", upload.single("avatar"), updateAvatarController);

// Addresses
router.get("/addresses", getAddressesController);
router.post("/addresses", validate(addressSchema), addAddressController);
router.patch("/addresses/:addressId", validate(updateAddressSchema), updateAddressController);
router.delete("/addresses/:addressId", deleteAddressController);

// Wishlist
router.get("/wishlist", getWishlistController);
router.post("/wishlist/:productId", toggleWishlistController);

export default router;
