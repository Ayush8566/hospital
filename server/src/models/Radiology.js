import mongoose from "mongoose";

const LabTestSchema = new mongoose.Schema(
  {
    name: String,
    code: String,
    price: Number,
  },
  { timestamps: true }
);

const LabOrderSchema = new mongoose.Schema(
  {
    encounter: { type: mongoose.Schema.Types.ObjectId, ref: "Encounter" },
    orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    tests: [
      {
        test: { type: mongoose.Schema.Types.ObjectId, ref: "LabTest" },
        status: {
          type: String,
          enum: ["ordered", "collected", "completed", "cancelled"],
          default: "ordered",
        },
        result: String,
      },
    ],
  },
  { timestamps: true }
);

const RadiologySchema = new mongoose.Schema(
  {
    name: String,
    code: String,
    price: Number,
  },
  { timestamps: true }
);

const RadiologyOrderSchema = new mongoose.Schema(
  {
    encounter: { type: mongoose.Schema.Types.ObjectId, ref: "Encounter" },
    orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    studies: [
      {
        study: { type: mongoose.Schema.Types.ObjectId, ref: "Radiology" },
        status: {
          type: String,
          enum: ["ordered", "scheduled", "completed", "cancelled"],
          default: "ordered",
        },
        report: String,
        scheduledAt: Date,
      },
    ],
  },
  { timestamps: true }
);

// ✅ Fix: check if model already exists
export const Radiology =
  mongoose.models.Radiology || mongoose.model("Radiology", RadiologySchema);

export const RadiologyOrder =
  mongoose.models.RadiologyOrder ||
  mongoose.model("RadiologyOrder", RadiologyOrderSchema);

export const LabTest =
  mongoose.models.LabTest || mongoose.model("LabTest", LabTestSchema);

export const LabOrder =
  mongoose.models.LabOrder || mongoose.model("LabOrder", LabOrderSchema);
