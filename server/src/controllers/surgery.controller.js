import Surgery from "../models/Surgery.js";

export const schedule = async (req, res, next) => {
  try {
    res.status(201).json(await Surgery.create(req.body));
  } catch (e) {
    next(e);
  }
};

export const list = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const filter = {};
    if (from || to) filter.scheduledAt = {};
    if (from) filter.scheduledAt.$gte = new Date(from);
    if (to) filter.scheduledAt.$lte = new Date(to);
    res.json(await Surgery.find(filter).sort("scheduledAt"));
  } catch (e) {
    next(e);
  }
};

export const update = async (req, res, next) => {
  try {
    res.json(
      await Surgery.findByIdAndUpdate(req.params.id, req.body, { new: true })
    );
  } catch (e) {
    next(e);
  }
};
