// server/src/models/LabTest.model.js
import mongoose from "mongoose";

const LabTestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    price: { type: Number, default: 0 },
  },
  { timestamps: true }
);
LabTestSchema.index({ name: 1 });
LabTestSchema.index({ code: 1 }, { unique: true });

const LabOrderSchema = new mongoose.Schema(
  {
    encounter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Encounter",
      required: true,
    },
    orderedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tests: [
      {
        test: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "LabTest",
          required: true,
        },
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
LabOrderSchema.index({ encounter: 1, createdAt: -1 });

const RadiologySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    price: { type: Number, default: 0 },
  },
  { timestamps: true }
);
RadiologySchema.index({ name: 1 });
RadiologySchema.index({ code: 1 }, { unique: true });

const RadiologyOrderSchema = new mongoose.Schema(
  {
    encounter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Encounter",
      required: true,
    },
    orderedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studies: [
      {
        study: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Radiology",
          required: true,
        },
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
RadiologyOrderSchema.index({ encounter: 1, createdAt: -1 });

// Named exports (to match your current file) and defaults for convenience
export const LabTest = mongoose.model("LabTest", LabTestSchema);
export const LabOrder = mongoose.model("LabOrder", LabOrderSchema);
export const Radiology = mongoose.model("Radiology", RadiologySchema);
export const RadiologyOrder = mongoose.model(
  "RadiologyOrder",
  RadiologyOrderSchema
);

export default {
  LabTest,
  LabOrder,
  Radiology,
  RadiologyOrder,
};
