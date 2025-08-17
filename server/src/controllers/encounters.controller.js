import Encounter from "../models/Encounter.js";
import { Bed } from "../models/Bed.js";
import createError from "http-errors";

export const create = async (req, res, next) => {
  try {
    const enc = await Encounter.create({ ...req.body, startedAt: new Date() });
    res.status(201).json(enc);
  } catch (e) {
    next(e);
  }
};

export const admitToBed = async (req, res, next) => {
  try {
    const { bedId } = req.body;
    const bed = await Bed.findById(bedId);
    if (!bed || bed.status !== "available")
      throw createError(400, "Bed not available");
    const enc = await Encounter.findByIdAndUpdate(
      req.params.id,
      { bed: bedId },
      { new: true }
    );
    bed.status = "occupied";
    bed.currentEncounter = enc._id;
    await bed.save();
    res.json(enc);
  } catch (e) {
    next(e);
  }
};

export const discharge = async (req, res, next) => {
  try {
    const enc = await Encounter.findByIdAndUpdate(
      req.params.id,
      { status: "discharged", endedAt: new Date() },
      { new: true }
    );
    if (enc?.bed) {
      const bed = await Bed.findById(enc.bed);
      if (bed) {
        bed.status = "cleaning";
        bed.currentEncounter = null;
        await bed.save();
      }
    }
    res.json(enc);
  } catch (e) {
    next(e);
  }
};

export const get = async (req, res, next) => {
  try {
    const enc = await Encounter.findById(req.params.id)
      .populate("patient")
      .populate("admittingDoctor", "name");
    res.json(enc);
  } catch (e) {
    next(e);
  }
};

export const list = async (req, res, next) => {
  try {
    const { patient, type, status = "active" } = req.query;
    const filter = {};
    if (patient) filter.patient = patient;
    if (type) filter.type = type;
    if (status) filter.status = status;
    const items = await Encounter.find(filter).sort("-createdAt");
    res.json(items);
  } catch (e) {
    next(e);
  }
};
