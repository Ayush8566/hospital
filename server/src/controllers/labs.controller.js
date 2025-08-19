// server/src/controllers/labs.controller.js
import mongoose from "mongoose";
import { LabTest, LabOrder } from "../models/LabTest.js";
import Patient from "../models/Patient.js";

// Helpers
const isObjectId = (v) => mongoose.Types.ObjectId.isValid(String(v || ""));

async function resolvePatientId(input) {
  const val = String(input || "").trim();
  if (!val) return null;
  if (isObjectId(val)) return val; // already an ObjectId
  const mrn = val.replace(/^MRN\s*/i, "").trim(); // strip "MRN " if present
  if (!mrn) return null;
  const p = await Patient.findOne({ mrn });
  return p?._id || null;
}

/**
 * GET /api/labs/tests (catalog)
 */
export const catalog = async (_req, res) => {
  try {
    const items = await LabTest.find({}).sort({ name: 1 });
    return res.json(items);
  } catch (e) {
    console.error("labs.catalog error:", e);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * POST /api/labs/tests
 * Body: { name, code, price }
 */
export const createTest = async (req, res) => {
  try {
    const { name, code, price } = req.body || {};
    if (!name || !code) {
      return res.status(400).json({ message: "name and code are required" });
    }
    const t = await LabTest.create({ name, code, price });
    return res.status(201).json(t);
  } catch (e) {
    console.error("labs.createTest error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

/**
 * POST /api/labs/orders
 * Body: { encounter (patient _id OR MRN), orderedBy, tests: [<LabTestId>...] }
 */
export const order = async (req, res) => {
  try {
    const { encounter, orderedBy } = req.body || {};
    let { tests } = req.body || {};

    if (
      !encounter ||
      !orderedBy ||
      !Array.isArray(tests) ||
      tests.length === 0
    ) {
      return res
        .status(400)
        .json({ message: "encounter, orderedBy and tests[] are required" });
    }

    const patientId = await resolvePatientId(encounter);
    if (!patientId) {
      return res
        .status(400)
        .json({ message: "Patient not found (invalid ID/MRN)" });
    }

    // Normalize: [id] -> [{ test: id }]
    const items = tests.map((t) => ({ test: t }));

    const created = await LabOrder.create({
      encounter: patientId,
      orderedBy,
      tests: items,
    });

    // Safe populate via re‑query
    const populated = await LabOrder.findById(created._id)
      .populate("tests.test", "name code")
      .populate("orderedBy", "name department")
      .populate("encounter", "_id");

    return res.status(201).json(populated);
  } catch (e) {
    console.error("labs.order error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

/**
 * GET /api/labs/orders?encounter=<patientIdOrMRN>
 */
export const listOrders = async (req, res) => {
  try {
    const { encounter } = req.query || {};
    let q = {};
    if (encounter) {
      const pid = await resolvePatientId(encounter);
      if (!pid) return res.json([]); // if cannot resolve MRN/ID
      q = { encounter: pid };
    }

    const items = await LabOrder.find(q)
      .populate("tests.test", "name code")
      .populate("orderedBy", "name department")
      .populate("encounter", "_id")
      .sort({ createdAt: -1 });

    return res.json(items);
  } catch (e) {
    console.error("labs.listOrders error:", e);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * PATCH /api/labs/orders/:id
 * Body: { index, status?, result? }
 */
export const updateResult = async (req, res) => {
  try {
    const { index, status, result } = req.body || {};
    const order = await LabOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Not found" });

    if (typeof index !== "number" || !order.tests[index]) {
      return res.status(400).json({ message: "Invalid test index" });
    }

    if (status) order.tests[index].status = status;
    if (result !== undefined) order.tests[index].result = result;

    await order.save();

    const populated = await order.populate("tests.test", "name code");
    return res.json(populated);
  } catch (e) {
    console.error("labs.updateResult error:", e);
    return res.status(400).json({ message: e.message || "Invalid payload" });
  }
};
