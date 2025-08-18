// server/src/controllers/radiology.controller.js
import { Radiology, RadiologyOrder } from "../models/Radiology.js";

/**
 * GET /api/radiology/studies (catalog)
 */
export const catalog = async (_req, res) => {
  try {
    const items = await Radiology.find({}).sort({ name: 1 });
    return res.json(items);
  } catch (e) {
    console.error("radiology.catalog error:", e);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * POST /api/radiology/studies
 * Body: { name, code, price }
 */
export const createStudy = async (req, res) => {
  try {
    const { name, code, price } = req.body || {};
    if (!name || !code) {
      return res.status(400).json({ message: "name and code are required" });
    }
    const s = await Radiology.create({ name, code, price });
    return res.status(201).json(s);
  } catch (e) {
    console.error("radiology.createStudy error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

/**
 * POST /api/radiology/orders
 * Body: { encounter, orderedBy, studies: [<StudyId>...], scheduledAt? }
 */
export const order = async (req, res) => {
  try {
    const { encounter, orderedBy, scheduledAt } = req.body || {};
    let { studies } = req.body || {};

    if (
      !encounter ||
      !orderedBy ||
      !Array.isArray(studies) ||
      studies.length === 0
    ) {
      return res
        .status(400)
        .json({ message: "encounter, orderedBy and studies[] are required" });
    }

    // Normalize: [id] -> [{ study: id, scheduledAt? }]
    const sched = scheduledAt ? new Date(scheduledAt) : undefined;
    studies = studies.map((s) => ({ study: s, scheduledAt: sched }));

    const created = await RadiologyOrder.create({
      encounter,
      orderedBy,
      studies,
    });
    const populated = await created
      .populate("studies.study", "name code")
      .populate("orderedBy", "name department")
      .populate("encounter", "patient status");

    return res.status(201).json(populated);
  } catch (e) {
    console.error("radiology.order error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

/**
 * GET /api/radiology/orders?encounter=<id>
 */
export const listOrders = async (req, res) => {
  try {
    const { encounter } = req.query || {};
    const filter = encounter ? { encounter } : {};
    const items = await RadiologyOrder.find(filter)
      .populate("studies.study", "name code")
      .populate("orderedBy", "name department")
      .populate("encounter", "patient status")
      .sort({ createdAt: -1 });

    return res.json(items);
  } catch (e) {
    console.error("radiology.listOrders error:", e);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * PATCH /api/radiology/orders/:id
 * Body: { index, status?, report?, scheduledAt? }
 */
export const updateReport = async (req, res) => {
  try {
    const { index, status, report, scheduledAt } = req.body || {};
    const order = await RadiologyOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Not found" });

    if (typeof index !== "number" || !order.studies[index]) {
      return res.status(400).json({ message: "Invalid study index" });
    }

    if (status) order.studies[index].status = status;
    if (report !== undefined) order.studies[index].report = report;
    if (scheduledAt) order.studies[index].scheduledAt = new Date(scheduledAt);

    await order.save();

    const populated = await order.populate("studies.study", "name code");
    return res.json(populated);
  } catch (e) {
    console.error("radiology.updateReport error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};
