import EMR from "../models/EMR.js";

export const getByEncounter = async (req, res, next) => {
  try {
    let emr = await EMR.findOne({ encounter: req.params.encounterId });
    if (!emr)
      emr = await EMR.create({
        encounter: req.params.encounterId,
        notes: [],
        orders: [],
      });
    res.json(emr);
  } catch (e) {
    next(e);
  }
};

export const addNote = async (req, res, next) => {
  try {
    const { type, text } = req.body;
    const emr = await EMR.findOneAndUpdate(
      { encounter: req.params.encounterId },
      { $push: { notes: { author: req.user.id, type, text } } },
      { new: true, upsert: true }
    );
    res.json(emr);
  } catch (e) {
    next(e);
  }
};
