import { PharmacyItem, StockMovement } from "../models/PharmacyItem.js";
import Prescription, { Medication } from "../models/Prescription.js";

export const catalog = async (req, res, next) => {
  try {
    res.json(await Medication.find().sort("name"));
  } catch (e) {
    next(e);
  }
};

export const upsertMedication = async (req, res, next) => {
  try {
    const { _id, ...rest } = req.body;
    const doc = _id
      ? await Medication.findByIdAndUpdate(_id, rest, { new: true })
      : await Medication.create(rest);
    res.json(doc);
  } catch (e) {
    next(e);
  }
};

export const items = async (req, res, next) => {
  try {
    res.json(await PharmacyItem.find().sort("name"));
  } catch (e) {
    next(e);
  }
};

export const upsertItem = async (req, res, next) => {
  try {
    const { _id, ...rest } = req.body;
    const doc = _id
      ? await PharmacyItem.findByIdAndUpdate(_id, rest, { new: true })
      : await PharmacyItem.create(rest);
    res.json(doc);
  } catch (e) {
    next(e);
  }
};

export const moveStock = async (req, res, next) => {
  try {
    const { item, type, qty, ref } = req.body;
    const i = await PharmacyItem.findById(item);
    if (type === "out" && i.stock < qty)
      return res.status(400).json({ message: "Insufficient stock" });
    i.stock += type === "in" ? qty : type === "out" ? -qty : 0;
    await i.save();
    const m = await StockMovement.create({ item, type, qty, ref });
    res.json({ item: i, movement: m });
  } catch (e) {
    next(e);
  }
};

export const prescribe = async (req, res, next) => {
  try {
    res.status(201).json(await Prescription.create(req.body));
  } catch (e) {
    next(e);
  }
};

export const listPrescriptions = async (req, res, next) => {
  try {
    const { encounter } = req.query;
    res.json(
      await Prescription.find(encounter ? { encounter } : {}).populate(
        "items.medication"
      )
    );
  } catch (e) {
    next(e);
  }
};
