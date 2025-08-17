import mongoose from "mongoose";

const Note = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    type: { type: String, enum: ["soap", "progress", "discharge", "surgery"] },
    text: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const Order = new mongoose.Schema(
  {
    kind: { type: String, enum: ["lab", "radiology", "medication"] },
    refId: { type: mongoose.Schema.Types.ObjectId },
    status: {
      type: String,
      enum: ["ordered", "in-progress", "completed", "cancelled"],
      default: "ordered",
    },
    notes: String,
  },
  { _id: false }
);

const EMRSchema = new mongoose.Schema(
  {
    encounter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Encounter",
      required: true,
      unique: true,
    },
    allergies: [String],
    diagnoses: [String],
    notes: [Note],
    orders: [Order],
  },
  { timestamps: true }
);

export default mongoose.model("EMR", EMRSchema);
