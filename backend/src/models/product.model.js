import mongoose from "mongoose";
import slugify from "slugify";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
    mrp: {
      type: Number,
      required: [true, "MRP is required"],
      min: 0,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    fabric: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    occasion: {
      type: String,
      enum: ["Wedding", "Festive", "Party Wear", "Daily Wear", "Casual", "Office Wear"],
      default: "Daily Wear",
    },
    length: { type: String, default: "6.3 meters (with blouse piece)" },
    careInstructions: { type: String, default: "Dry Clean Only" },
    images: {
      type: [imageSchema],
      validate: {
        validator: (arr) => arr.length > 0,
        message: "At least one product image is required",
      },
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    sku: {
      type: String,
      unique: true,
      uppercase: true,
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    tags: [{ type: String, trim: true, lowercase: true }],
  },
  { timestamps: true }
);

// Virtual: discount percentage
productSchema.virtual("discountPercent").get(function () {
  if (!this.mrp || this.mrp <= this.price) return 0;
  return Math.round(((this.mrp - this.price) / this.mrp) * 100);
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

// Auto-generate slug & SKU
productSchema.pre("save", function (next) {
  if (this.isModified("name") || this.isNew) {
    this.slug = `${slugify(this.name, { lower: true, strict: true })}-${this._id.toString().slice(-6)}`;
  }
  if (!this.sku) {
    this.sku = `KS-${this._id.toString().slice(-8).toUpperCase()}`;
  }
  next();
});

productSchema.index({ name: "text", description: "text", tags: "text" });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });

export const Product = mongoose.model("Product", productSchema);
