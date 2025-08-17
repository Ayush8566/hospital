import mongoose from "mongoose";
import { EncounterType } from "../utils/constants.js";

const EncounterSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    type: { type: String, enum: EncounterType, required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    admittingDoctor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: "Ward" },
    bed: { type: mongoose.Schema.Types.ObjectId, ref: "Bed" },
    chiefComplaint: String,
    status: {
      type: String,
      enum: ["active", "discharged", "cancelled"],
      default: "active",
    },
    vitals: {
      hr: Number,
      bpSys: Number,
      bpDia: Number,
      temp: Number,
      spo2: Number,
      rr: Number,
    },
    triageLevel: { type: Number, min: 1, max: 5 }, // for ED
    startedAt: Date,
    endedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Encounter", EncounterSchema);
