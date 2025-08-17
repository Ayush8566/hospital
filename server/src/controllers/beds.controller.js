import { Ward, Bed } from "../models/Bed.js";

export const wards = async (req, res, next) => {
  try {
    res.json(await Ward.find().sort("name"));
  } catch (e) {
    next(e);
  }
};

export const beds = async (req, res, next) => {
  try {
    const { ward } = req.query;
    const filter = ward ? { ward } : {};
    res.json(await Bed.find(filter).populate("ward").sort("code"));
  } catch (e) {
    next(e);
  }
};

export const createWard = async (req, res, next) => {
  try {
    res.status(201).json(await Ward.create(req.body));
  } catch (e) {
    next(e);
  }
};

export const createBed = async (req, res, next) => {
  try {
    res.status(201).json(await Bed.create(req.body));
  } catch (e) {
    next(e);
  }
};

export const updateBedStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    res.json(
      await Bed.findByIdAndUpdate(req.params.id, { status }, { new: true })
    );
  } catch (e) {
    next(e);
  }
};
