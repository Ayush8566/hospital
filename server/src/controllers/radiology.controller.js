// server/src/controllers/radiology.controller.js
import mongoose from "mongoose";
import { Radiology, RadiologyOrder } from "../models/Radiology.js";
import Patient from "../models/Patient.js";

/**
 * Helpers
 */
const isObjectId = (v) => mongoose.Types.ObjectId.isValid(String(v || ""));

async function resolvePatientId(input) {
  const val = String(input || "").trim();
  if (!val) return null;
  if (isObjectId(val)) return val; // already an ObjectId string

  // Treat as MRN; tolerant of "MRN 12345" or "MRN P765867"
  const mrn = val.replace(/^MRN\s*/i, "").trim();
  if (!mrn) return null;

  const p = await Patient.findOne({ mrn });
  return p?._id || null;
}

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
 * encounter accepts Patient _id OR MRN; stored as encounter=<patientId>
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

    const patientId = await resolvePatientId(encounter);
    if (!patientId) {
      return res
        .status(400)
        .json({ message: "Patient not found (invalid ID/MRN)" });
    }

    // Normalize: [id] -> [{ study: id, scheduledAt? }]
    const sched = scheduledAt ? new Date(scheduledAt) : undefined;
    studies = studies.map((s) => ({ study: s, scheduledAt: sched }));

    const created = await RadiologyOrder.create({
      encounter: patientId, // store resolved patient id
      orderedBy,
      studies,
    });

    // Re-query and populate using a query (reliable across mongoose versions)
    const populated = await RadiologyOrder.findById(created._id)
      .populate("studies.study", "name code")
      .populate("orderedBy", "name department")
      .populate("encounter", "_id"); // it's the patient id here

    return res.status(201).json(populated);
  } catch (e) {
    console.error("radiology.order error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

/**
 * GET /api/radiology/orders?encounter=<idOrMrn>
 * encounter filter accepts Patient _id or MRN
 */
export const listOrders = async (req, res) => {
  try {
    const { encounter } = req.query || {};
    let q = {};

    if (encounter) {
      const patientId = await resolvePatientId(encounter);
      if (!patientId) return res.json([]); // quietly return empty if not resolvable
      q = { encounter: patientId };
    }

    const items = await RadiologyOrder.find(q)
      .populate("studies.study", "name code")
      .populate("orderedBy", "name department")
      .populate("encounter", "_id")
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
