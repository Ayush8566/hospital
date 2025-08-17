import Patient from "../models/Patient.js";

export const list = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const filter = q
      ? {
          $or: [
            { firstName: new RegExp(q, "i") },
            { lastName: new RegExp(q, "i") },
            { mrn: new RegExp(q, "i") },
            { phone: new RegExp(q, "i") },
          ],
        }
      : {};
    const [items, count] = await Promise.all([
      Patient.find(filter)
        .sort("-createdAt")
        .skip((page - 1) * limit)
        .limit(+limit),
      Patient.countDocuments(filter),
    ]);
    res.json({ items, count });
  } catch (e) {
    next(e);
  }
};

export const create = async (req, res, next) => {
  try {
    const data = req.body;
    if (!data.mrn) {
      data.mrn = "P" + Math.random().toString().slice(2, 8);
    }
    const patient = await Patient.create(data);
    res.status(201).json(patient);
  } catch (e) {
    next(e);
  }
};

export const get = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    res.json(patient);
  } catch (e) {
    next(e);
  }
};

export const update = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(patient);
  } catch (e) {
    next(e);
  }
};
