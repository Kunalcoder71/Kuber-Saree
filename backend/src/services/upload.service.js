import cloudinary from "../config/cloudinary.js";
import { ApiError } from "../utils/ApiError.js";
import { logger } from "../utils/logger.js";


export const uploadBufferToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) {
          logger.error("Cloudinary upload failed:", error.message);
          return reject(new ApiError(500, "Image upload failed"));
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
};


export const uploadMultipleToCloudinary = async (files, folder) => {
  return Promise.all(files.map((file) => uploadBufferToCloudinary(file.buffer, folder)));
};

/** Deletes an image from Cloudinary by its publicId */
export const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    logger.error(`Failed to delete image ${publicId}:`, error.message);
  }
};

export const deleteMultipleFromCloudinary = async (publicIds = []) => {
  await Promise.all(publicIds.map((id) => deleteFromCloudinary(id)));
};
