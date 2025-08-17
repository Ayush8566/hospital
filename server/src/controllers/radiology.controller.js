import { Radiology, RadiologyOrder } from "../models/Radiology.js";

export const catalog = async (req, res, next) => {
  try {
    res.json(await Radiology.find().sort("name"));
  } catch (e) {
    next(e);
  }
};

export const createStudy = async (req, res, next) => {
  try {
    res.status(201).json(await Radiology.create(req.body));
  } catch (e) {
    next(e);
  }
};

export const order = async (req, res, next) => {
  try {
    const { encounter, studies, orderedBy, scheduledAt } = req.body;
    const o = await RadiologyOrder.create({
      encounter,
      orderedBy,
      studies: studies.map((s) => ({ study: s, scheduledAt })),
    });
    res.status(201).json(o);
  } catch (e) {
    next(e);
  }
};

export const listOrders = async (req, res, next) => {
  try {
    const { encounter } = req.query;
    const items = await RadiologyOrder.find(
      encounter ? { encounter } : {}
    ).populate("studies.study");
    res.json(items);
  } catch (e) {
    next(e);
  }
};

export const updateReport = async (req, res, next) => {
  try {
    const { index, status, report, scheduledAt } = req.body;
    const o = await RadiologyOrder.findById(req.params.id);
    if (o && o.studies[index]) {
      if (status) o.studies[index].status = status;
      if (report !== undefined) o.studies[index].report = report;
      if (scheduledAt) o.studies[index].scheduledAt = scheduledAt;
      await o.save();
    }
    res.json(o);
  } catch (e) {
    next(e);
  }
};
