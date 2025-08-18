// server/src/controllers/billing.controller.js
import { Invoice, Payment } from "../models/Invoice.js";

export const createInvoice = async (req, res) => {
  try {
    const { encounter, items } = req.body || {};
    if (!encounter || !Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "encounter and items[] are required" });
    }
    const inv = await Invoice.create({
      encounter,
      items: items.map((i) => ({
        description: i.description || "",
        qty: Number(i.qty || 0),
        unitPrice: Number(i.unitPrice || 0),
        // amount will be auto-set in pre-save
      })),
      // total auto-set in pre-save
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
    const items = await Invoice.find(encounter ? { encounter } : {}).sort({
      createdAt: -1,
    });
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
