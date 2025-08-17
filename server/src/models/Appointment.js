import mongoose from "mongoose";
import { AppointmentStatus } from "../utils/constants.js";

const AppointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    department: String,
    reason: String,
    status: { type: String, enum: AppointmentStatus, default: "scheduled" },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    notes: String,
    queueNumber: Number,
  },
  { timestamps: true }
);

export default mongoose.model("Appointment", AppointmentSchema);
