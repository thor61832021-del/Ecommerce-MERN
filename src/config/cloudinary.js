// src/config/cloudinary.js
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
};

export const uploadToCloudinary = async (localFilePath, folder = "ecommerce/products") => {
  configureCloudinary();
  try {
    if (!localFilePath) return null;

    const result = await cloudinary.uploader.upload(localFilePath, {
      folder,
      resource_type: "image",
      transformation: [{ width: 1000, height: 1000, crop: "limit", quality: "auto" }],
    });

    if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    if (localFilePath && fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
    throw error;
  }
};

export const deleteFromCloudinary = async (publicId) => {
  configureCloudinary();
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId);
};