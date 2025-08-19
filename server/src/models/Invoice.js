// server/src/models/Invoice.js
import mongoose from "mongoose";
import { ClaimStatus } from "../utils/constants.js";

const InvoiceItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 1, default: 1 },
    unitPrice: { type: Number, required: true, min: 0, default: 0 },
    amount: { type: Number, min: 0, default: 0 }, // auto: qty * unitPrice
  },
  { _id: false }
);

const InvoiceSchema = new mongoose.Schema(
  {
    // By design, encounter is set equal to patient _id at creation time per your request.
    encounter: { type: mongoose.Schema.Types.ObjectId, ref: "Encounter" },
    items: { type: [InvoiceItemSchema], default: [] },
    total: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["unpaid", "partially-paid", "paid", "void"],
      default: "unpaid",
      index: true,
    },
  },
  { timestamps: true }
);

// auto compute line amounts and total
InvoiceSchema.pre("save", function (next) {
  (this.items || []).forEach((it) => {
    const qty = Number(it.qty || 0);
    const price = Number(it.unitPrice || 0);
    it.amount = Math.max(0, qty * price);
  });
  this.total = (this.items || []).reduce(
    (s, it) => s + Number(it.amount || 0),
    0
  );
  next();
});

const PaymentSchema = new mongoose.Schema(
  {
    invoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Invoice",
      required: true,
      index: true,
    },
    method: {
      type: String,
      enum: ["cash", "card", "upi", "insurance"],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    txnId: { type: String, trim: true },
  },
  { timestamps: true }
);

const InsuranceClaimSchema = new mongoose.Schema(
  {
    encounter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Encounter",
      required: true,
      index: true,
    },
    insurer: { type: String, trim: true },
    policyNo: { type: String, trim: true },
    status: { type: String, enum: ClaimStatus, default: "draft", index: true },
    amountClaimed: { type: Number, default: 0, min: 0 },
    amountApproved: { type: Number, default: 0, min: 0 },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Invoice =
  mongoose.models.Invoice || mongoose.model("Invoice", InvoiceSchema);

export const Payment =
  mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);

export const InsuranceClaim =
  mongoose.models.InsuranceClaim ||
  mongoose.model("InsuranceClaim", InsuranceClaimSchema);
