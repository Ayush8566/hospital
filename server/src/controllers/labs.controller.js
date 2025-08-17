import { LabTest, LabOrder } from "../models/LabTest.js";

export const catalog = async (req, res, next) => {
  try {
    res.json(await LabTest.find().sort("name"));
  } catch (e) {
    next(e);
  }
};

export const createTest = async (req, res, next) => {
  try {
    res.status(201).json(await LabTest.create(req.body));
  } catch (e) {
    next(e);
  }
};

export const order = async (req, res, next) => {
  try {
    const { encounter, tests, orderedBy } = req.body;
    const o = await LabOrder.create({
      encounter,
      orderedBy,
      tests: tests.map((t) => ({ test: t })),
    });
    res.status(201).json(o);
  } catch (e) {
    next(e);
  }
};

export const listOrders = async (req, res, next) => {
  try {
    const { encounter } = req.query;
    const filter = encounter ? { encounter } : {};
    const items = await LabOrder.find(filter).populate("tests.test");
    res.json(items);
  } catch (e) {
    next(e);
  }
};

export const updateResult = async (req, res, next) => {
  try {
    const { index, status, result } = req.body;
    const order = await LabOrder.findById(req.params.id);
    if (order && order.tests[index]) {
      if (status) order.tests[index].status = status;
      if (result !== undefined) order.tests[index].result = result;
      await order.save();
    }
    res.json(order);
  } catch (e) {
    next(e);
  }
};
