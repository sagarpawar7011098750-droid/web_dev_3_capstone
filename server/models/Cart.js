import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    variantLabel: { type: String, default: "" },
    priceDelta: { type: Number, default: 0 },
  },
  { _id: true }
);

const savedItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    variantLabel: { type: String, default: "" },
    priceDelta: { type: Number, default: 0 },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [cartItemSchema],
    savedForLater: [savedItemSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Cart", cartSchema);
