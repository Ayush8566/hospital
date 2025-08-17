import mongoose from "mongoose";
import { Genders } from "../utils/constants.js";

const Address = new mongoose.Schema(
  {
    line1: String,
    line2: String,
    city: String,
    state: String,
    zip: String,
    country: String,
  },
  { _id: false }
);

const PatientSchema = new mongoose.Schema(
  {
    digitalHealthId: { type: String, index: true },
    mrn: { type: String, unique: true, required: true },
    firstName: String,
    lastName: String,
    dob: Date,
    gender: { type: String, enum: Genders },
    phone: String,
    email: String,
    address: Address,
    emergencyContact: { name: String, phone: String, relation: String },
  },
  { timestamps: true }
);

export default mongoose.model("Patient", PatientSchema);
