// server/src/models/PharmacyItem.js
import mongoose from "mongoose";

const PharmacyItemSchema = new mongoose.Schema(
  {
    sku: { type: String, unique: true, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    price: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    reorderLevel: { type: Number, default: 10, min: 0 },
  },
  { timestamps: true }
);

const StockMovementSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PharmacyItem",
      required: true,
      index: true,
    },
    type: { type: String, enum: ["in", "out", "adjust"], required: true },
    qty: { type: Number, required: true, min: 1 },
    ref: { type: String, trim: true },
  },
  { timestamps: true }
);

export const PharmacyItem =
  mongoose.models.PharmacyItem ||
  mongoose.model("PharmacyItem", PharmacyItemSchema);

export const StockMovement =
  mongoose.models.StockMovement ||
  mongoose.model("StockMovement", StockMovementSchema);
