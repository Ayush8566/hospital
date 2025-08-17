import mongoose from "mongoose";

const PharmacyItemSchema = new mongoose.Schema(
  {
    sku: { type: String, unique: true },
    name: String,
    category: String,
    price: Number,
    stock: Number,
    reorderLevel: Number,
  },
  { timestamps: true }
);

const StockMovementSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: "PharmacyItem" },
    type: { type: String, enum: ["in", "out", "adjust"] },
    qty: Number,
    ref: String,
  },
  { timestamps: true }
);

export const PharmacyItem = mongoose.model("PharmacyItem", PharmacyItemSchema);
export const StockMovement = mongoose.model(
  "StockMovement",
  StockMovementSchema
);
