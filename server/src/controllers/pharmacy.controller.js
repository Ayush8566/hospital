// server/src/controllers/pharmacy.controller.js
import { PharmacyItem, StockMovement } from "../models/PharmacyItem.js";
import Prescription, { Medication } from "../models/Prescription.js";

export const catalog = async (_req, res) => {
  try {
    const items = await Medication.find({}).sort("name");
    res.json(items);
  } catch (e) {
    console.error("pharmacy.catalog error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

export const upsertMedication = async (req, res) => {
  try {
    const { _id, ...rest } = req.body || {};
    const doc = _id
      ? await Medication.findByIdAndUpdate(_id, rest, { new: true })
      : await Medication.create(rest);
    res.json(doc);
  } catch (e) {
    console.error("pharmacy.upsertMedication error:", e);
    res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

export const items = async (_req, res) => {
  try {
    const list = await PharmacyItem.find({}).sort("name");
    res.json(list);
  } catch (e) {
    console.error("pharmacy.items error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

export const upsertItem = async (req, res) => {
  try {
    const { _id, ...rest } = req.body || {};
    if (!rest.sku || !rest.name) {
      return res.status(400).json({ message: "sku and name are required" });
    }
    const doc = _id
      ? await PharmacyItem.findByIdAndUpdate(_id, rest, { new: true })
      : await PharmacyItem.create(rest);
    res.json(doc);
  } catch (e) {
    console.error("pharmacy.upsertItem error:", e);
    res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

export const moveStock = async (req, res) => {
  try {
    const { item, type, qty, ref } = req.body || {};
    if (!item || !type || !qty) {
      return res
        .status(400)
        .json({ message: "item, type and qty are required" });
    }
    const i = await PharmacyItem.findById(item);
    if (!i) return res.status(404).json({ message: "Item not found" });

    if (type === "out" && i.stock < qty) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    i.stock += type === "in" ? qty : type === "out" ? -qty : 0;
    await i.save();
    const m = await StockMovement.create({
      item,
      type,
      qty,
      ref: ref || "adjust",
    });
    res.json({ item: i, movement: m });
  } catch (e) {
    console.error("pharmacy.moveStock error:", e);
    res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

export const prescribe = async (req, res) => {
  try {
    // Expect: { encounter, items:[{ medication:<id>, dose, freq, days, qty }] }
    const p = await Prescription.create(req.body);
    res.status(201).json(p);
  } catch (e) {
    console.error("pharmacy.prescribe error:", e);
    res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

export const listPrescriptions = async (req, res) => {
  try {
    const { encounter } = req.query || {};
    const q = encounter ? { encounter } : {};
    const list = await Prescription.find(q).populate("items.medication");
    res.json(list);
  } catch (e) {
    console.error("pharmacy.listPrescriptions error:", e);
    res.status(500).json({ message: "Server error" });
  }
};
