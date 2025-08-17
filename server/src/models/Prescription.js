import mongoose from "mongoose";

const MedicationSchema = new mongoose.Schema(
  {
    name: String,
    strength: String,
    form: String,
    stock: Number,
    reorderLevel: Number,
    price: Number,
  },
  { timestamps: true }
);

const PrescriptionSchema = new mongoose.Schema(
  {
    encounter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Encounter",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        medication: { type: mongoose.Schema.Types.ObjectId, ref: "Medication" },
        dose: String,
        frequency: String,
        duration: String,
        route: String,
        instructions: String,
        qty: Number,
      },
    ],
  },
  { timestamps: true }
);

export const Medication = mongoose.model("Medication", MedicationSchema);
export default mongoose.model("Prescription", PrescriptionSchema);
