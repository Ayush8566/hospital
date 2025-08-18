// server/src/models/BedCounter.js
import mongoose from "mongoose";

const BedCounterSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "global" },
    total: { type: Number, default: 500 },
    available: { type: Number, default: 500 },
  },
  { timestamps: true }
);

export default mongoose.model("BedCounter", BedCounterSchema);
