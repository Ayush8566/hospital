import mongoose from "mongoose";

const SurgerySchema = new mongoose.Schema(
  {
    encounter: { type: mongoose.Schema.Types.ObjectId, ref: "Encounter" },
    procedure: String,
    surgeon: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    theatre: { type: String },
    scheduledAt: Date,
    status: {
      type: String,
      enum: ["scheduled", "in-progress", "completed", "cancelled"],
      default: "scheduled",
    },
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model("Surgery", SurgerySchema);
