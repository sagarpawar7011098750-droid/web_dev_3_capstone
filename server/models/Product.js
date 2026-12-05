import mongoose from "mongoose";

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    type: { type: String, default: "Option" },
    colorHex: { type: String, default: "" },
    priceDelta: { type: Number, default: 0 },
    stock: { type: Number, default: 20 },
  },
  { _id: false }
);

const specSchema = new mongoose.Schema(
  { key: { type: String, required: true }, value: { type: String, required: true } },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: true, trim: true },
    sku: { type: String, unique: true, sparse: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    subCategory: { type: String, default: "" },
    description: { type: String, required: true },
    highlights: [{ type: String }],
    specs: [specSchema],
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0 },
    stock: { type: Number, required: true, min: 0, default: 25 },
    soldCount: { type: Number, default: 0 },
    images: [{ type: String }],
    variants: [variantSchema],
    seller: {
      name: { type: String, default: "VoltKart Retail India" },
      rating: { type: Number, default: 4.7 },
      fulfilledByVoltKart: { type: Boolean, default: true },
    },
    isAssured: { type: Boolean, default: true },
    isFlashDeal: { type: Boolean, default: false },
    dealExpiresAt: { type: Date },
    isFeatured: { type: Boolean, default: false },
    isBestseller: { type: Boolean, default: false },
    returnPolicy: { type: String, default: "7 Days Service Center Replacement" },
    warranty: { type: String, default: "1 Year Manufacturer Warranty" },
    deliveryDays: { type: Number, default: 2 },
    rating: { type: Number, default: 4.2, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

productSchema.pre("save", function (next) {
  this.discountPercent = this.mrp > 0 && this.price <= this.mrp ? Math.round(((this.mrp - this.price) / this.mrp) * 100) : 0;
  next();
});

productSchema.index({ title: "text", brand: "text", description: "text", tags: "text", subCategory: "text" });
productSchema.index({ category: 1, price: 1, rating: -1 });
productSchema.index({ isFlashDeal: 1, isBestseller: 1, isFeatured: 1 });

export default mongoose.model("Product", productSchema);
