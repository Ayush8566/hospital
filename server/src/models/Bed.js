import mongoose from "mongoose";
import { BedStatus } from "../utils/constants.js";

const WardSchema = new mongoose.Schema(
  {
    name: String,
    type: {
      type: String,
      enum: ["general", "icu", "picu", "nicu", "ot", "maternity"],
    },
    floor: Number,
  },
  { timestamps: true }
);

const BedSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: "Ward" },
    status: { type: String, enum: BedStatus, default: "available" },
    currentEncounter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Encounter",
    },
  },
  { timestamps: true }
);

export const Ward = mongoose.model("Ward", WardSchema);
export const Bed = mongoose.model("Bed", BedSchema);
