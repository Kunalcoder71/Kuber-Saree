import "dotenv/config";
import { connectDB } from "../config/db.js";
import { logger } from "../utils/logger.js";
import { User } from "../models/user.model.js";
import { Category } from "../models/category.model.js";
import { Product } from "../models/product.model.js";
import { uploadBufferToCloudinary } from "../services/upload.service.js";
import mongoose from "mongoose";

const categoriesData = [
  { name: "Banarasi", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400" },
  { name: "Kanjivaram", image: "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=400" },
];

const productsData = [
  {
    name: "Banarasi Silk Saree - Maroon Gold",
    price: 2999,
    mrp: 3999,
    fabric: "Pure Silk",
    color: "Maroon-Gold",
    occasion: "Wedding",
    category: "Banarasi",
    stock: 5,
    isFeatured: true,
    description:
      "Beautiful Banarasi silk saree with intricate gold zari work. Perfect for weddings and festive occasions.",
  },
  {
    name: "Kanjivaram Silk Saree - Red",
    price: 4599,
    mrp: 5999,
    fabric: "Kanjivaram Silk",
    color: "Red",
    occasion: "Wedding",
    category: "Kanjivaram",
    stock: 3,
    isFeatured: true,
    description: "Elegant Kanjivaram silk saree with traditional temple border design.",
  },
  {
    name: "Cotton Saree - Blue Floral",
    price: 799,
    mrp: 1299,
    fabric: "Cotton",
    color: "Blue",
    occasion: "Daily Wear",
    category: "Cotton",
    stock: 12,
    isFeatured: true,
    description: "Comfortable cotton saree with beautiful floral print. Perfect for daily wear.",
  },
  {
    name: "Bandhani Saree - Green",
    price: 1899,
    mrp: 2499,
    fabric: "Georgette",
    color: "Green",
    occasion: "Party Wear",
    category: "Bandhani",
    stock: 8,
    isFeatured: true,
    description: "Traditional Bandhani saree with modern georgette fabric. Ideal for parties.",
  },
  {
    name: "Silk Blend Saree - Pink",
    price: 1499,
    mrp: 1999,
    fabric: "Silk Blend",
    color: "Pink",
    occasion: "Festive",
    category: "Silk",
    stock: 15,
    isFeatured: false,
    description: "Beautiful silk blend saree with delicate embroidery work.",
  },
  {
    name: "Bridal Collection - Golden",
    price: 8999,
    mrp: 12999,
    fabric: "Pure Silk",
    color: "Golden",
    occasion: "Wedding",
    category: "Bridal",
    stock: 2,
    isFeatured: false,
    description: "Exclusive bridal saree with heavy zari and stone work. A masterpiece for your special day.",
  },
];

/** Downloads an image from a URL and uploads it to Cloudinary */
const uploadFromUrl = async (url, folder) => {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return uploadBufferToCloudinary(buffer, folder);
};

const seed = async () => {
  await connectDB();

  logger.info("Seeding database...");

  // 1. Admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@kubersaree.com";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: process.env.ADMIN_NAME || "Admin",
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || "Admin@12345",
      role: "admin",
      isEmailVerified: true,
    });
    logger.info(`Admin user created: ${admin.email}`);
  } else {
    logger.info("Admin user already exists, skipping.");
  }

  // 2. Categories
  const categoryMap = {};
  for (const cat of categoriesData) {
    let category = await Category.findOne({ name: cat.name });
    if (!category) {
      const image = await uploadFromUrl(cat.image, "kuber-saree/categories");
      category = await Category.create({ name: cat.name, image });
      logger.info(`Category created: ${category.name}`);
    } else {
      logger.info(`Category already exists: ${category.name}`);
    }
    categoryMap[cat.name] = category._id;
  }

  // 3. Products
  for (const prod of productsData) {
    const existing = await Product.findOne({ name: prod.name });
    if (existing) {
      logger.info(`Product already exists: ${prod.name}`);
      continue;
    }

    const images = [];
    for (const imgUrl of prod.images) {
      const uploaded = await uploadFromUrl(imgUrl, "kuber-saree/products");
      images.push(uploaded);
    }

    await Product.create({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      mrp: prod.mrp,
      category: categoryMap[prod.category],
      fabric: prod.fabric,
      color: prod.color,
      occasion: prod.occasion,
      images,
      stock: prod.stock,
      isFeatured: prod.isFeatured,
      isActive: true,
    });
    logger.info(`Product created: ${prod.name}`);
  }

  logger.info("Seeding complete.");
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((error) => {
  logger.error("Seeding failed:", error.message);
  process.exit(1);
});
