import { InsuranceClaim } from "../models/Invoice.js";

export const create = async (req, res, next) => {
  try {
    res.status(201).json(await InsuranceClaim.create(req.body));
  } catch (e) {
    next(e);
  }
};

export const list = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    res.json(await InsuranceClaim.find(filter).sort("-createdAt"));
  } catch (e) {
    next(e);
  }
};

export const update = async (req, res, next) => {
  try {
    res.json(
      await InsuranceClaim.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      })
    );
  } catch (e) {
    next(e);
  }
};
