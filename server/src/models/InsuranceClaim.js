import mongoose from "mongoose";
import { ClaimStatus } from "../utils/constants.js";

const InvoiceSchema = new mongoose.Schema(
  {
    encounter: { type: mongoose.Schema.Types.ObjectId, ref: "Encounter" },
    items: [
      { description: String, qty: Number, unitPrice: Number, amount: Number },
    ],
    total: Number,
    status: {
      type: String,
      enum: ["unpaid", "partially-paid", "paid", "void"],
      default: "unpaid",
    },
  },
  { timestamps: true }
);

const PaymentSchema = new mongoose.Schema(
  {
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice" },
    method: { type: String, enum: ["cash", "card", "upi", "insurance"] },
    amount: Number,
    txnId: String,
  },
  { timestamps: true }
);

const InsuranceClaimSchema = new mongoose.Schema(
  {
    encounter: { type: mongoose.Schema.Types.ObjectId, ref: "Encounter" },
    insurer: String,
    policyNo: String,
    status: { type: String, enum: ClaimStatus, default: "draft" },
    amountClaimed: Number,
    amountApproved: Number,
    notes: String,
  },
  { timestamps: true }
);

export const Invoice = mongoose.model("Invoice", InvoiceSchema);
export const Payment = mongoose.model("Payment", PaymentSchema);
export const InsuranceClaim = mongoose.model(
  "InsuranceClaim",
  InsuranceClaimSchema
);
