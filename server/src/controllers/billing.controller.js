// server/src/controllers/billing.controller.js
import { Invoice, Payment } from "../models/Invoice.js";
import Patient from "../models/Patient.js";
import mongoose from "mongoose";

// Utility: check ObjectId
const isObjectId = (v) => mongoose.Types.ObjectId.isValid(String(v || ""));

// Normalize patient input: supports _id or MRN
async function resolvePatientId(input) {
  const val = String(input || "").trim();
  if (!val) return null;
  // If it looks like an ObjectId, use it as-is
  if (isObjectId(val)) return val;
  // Otherwise treat as MRN: allow prefixes like "MRN 12345" or raw "12345"
  // Strip "MRN" and spaces
  const mrn = val.replace(/^MRN\s*/i, "").trim();
  if (!mrn) return null;
  const p = await Patient.findOne({ mrn: mrn });
  return p?._id || null;
}

/**
 * Create invoice
 * - Accepts patient as Mongo _id or MRN text (e.g., "MRN P765867")
 * - encounter = resolved patient _id
 * - items required
 */
export const createInvoice = async (req, res) => {
  try {
    const { patient, items } = req.body || {};

    if (!patient || !Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "patient and items[] are required" });
    }

    const patientId = await resolvePatientId(patient);
    if (!patientId) {
      return res
        .status(400)
        .json({ message: "Patient not found (invalid ID/MRN)" });
    }

    const normalizedItems = items.map((i) => ({
      description: String(i.description || "").trim(),
      qty: Number(i.qty || 0),
      unitPrice: Number(i.unitPrice || 0),
    }));

    const inv = await Invoice.create({
      encounter: patientId, // encounter = patient
      items: normalizedItems,
    });

    return res.status(201).json(inv);
  } catch (e) {
    console.error("createInvoice error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

export const getInvoice = async (req, res) => {
  try {
    const inv = await Invoice.findById(req.params.id);
    if (!inv) return res.status(404).json({ message: "Not found" });
    return res.json(inv);
  } catch (e) {
    console.error("getInvoice error:", e);
    return res.status(400).json({ message: e.message || "Invalid ID" });
  }
};

export const listInvoices = async (req, res) => {
  try {
    const { encounter } = req.query || {};
    let q = {};
    if (encounter) {
      // Support filter by patient _id or MRN here as well
      const pid = await resolvePatientId(encounter);
      if (!pid) {
        return res.json([]); // no matches if mrn/id didn't resolve
      }
      q = { encounter: pid };
    }
    const items = await Invoice.find(q).sort({ createdAt: -1 });
    return res.json(items);
  } catch (e) {
    console.error("listInvoices error:", e);
    return res.status(500).json({ message: "Server error" });
  }
};

export const pay = async (req, res) => {
  try {
    const { amount, method, txnId } = req.body || {};
    const inv = await Invoice.findById(req.params.id);
    if (!inv) return res.status(404).json({ message: "Invoice not found" });

    if (typeof amount !== "number" || amount <= 0 || !method) {
      return res
        .status(400)
        .json({ message: "amount>0 and method are required" });
    }

    const payment = await Payment.create({
      invoice: inv._id,
      amount: Number(amount),
      method,
      txnId: txnId || undefined,
    });

    const paidAgg = await Payment.aggregate([
      { $match: { invoice: inv._id } },
      { $group: { _id: "$invoice", total: { $sum: "$amount" } } },
    ]);
    const paidSoFar = paidAgg?.[0]?.total || 0;

    inv.status =
      paidSoFar >= inv.total
        ? "paid"
        : paidSoFar > 0
        ? "partially-paid"
        : "unpaid";
    await inv.save();

    return res.json({ invoice: inv, payment });
  } catch (e) {
    console.error("pay error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};
