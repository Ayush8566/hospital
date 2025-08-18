// server/src/controllers/beds.controller.js
import mongoose from "mongoose";
import { Ward, Bed } from "../models/Bed.js";
import BedCounter from "../models/BedCounter.js";

// Helpers
async function getCounter(session) {
  let doc = await BedCounter.findOne({ key: "global" }).session(session);
  if (!doc) {
    doc = await BedCounter.create(
      [{ key: "global", total: 500, available: 500 }],
      { session }
    ).then((r) => r[0]);
  }
  return doc;
}

// Read
export const wards = async (_req, res) => {
  try {
    const items = await Ward.find({}).sort({ name: 1 });
    res.json(items);
  } catch (e) {
    console.error("wards error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

export const beds = async (req, res) => {
  try {
    const { wardId, status, limit = 1000 } = req.query;
    const q = {};
    if (wardId) q.ward = wardId;
    if (status) q.status = status;

    const raw = await Bed.find(q)
      .populate("ward", "name type")
      .sort({ code: 1 })
      .limit(Number(limit));

    const items = raw.map((b) => ({
      _id: b._id,
      code: b.code,
      status: b.status,
      wardId: b.ward?._id || null,
      wardName: b.ward?.name || "Unknown",
      wardType: b.ward?.type || null,
      currentEncounter: b.currentEncounter || null,
    }));

    res.json(items);
  } catch (e) {
    console.error("beds error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

// Mutations
export const createWard = async (req, res) => {
  try {
    const ward = await Ward.create(req.body);
    res.status(201).json(ward);
  } catch (e) {
    console.error("createWard error:", e);
    res.status(400).json({ message: e.message || "Invalid ward payload" });
  }
};

export const createBed = async (req, res) => {
  try {
    const bed = await Bed.create(req.body);
    res.status(201).json(bed);
  } catch (e) {
    console.error("createBed error:", e);
    res.status(400).json({ message: e.message || "Invalid bed payload" });
  }
};

export const updateBedStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const bed = await Bed.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!bed) return res.status(404).json({ message: "Not found" });
    res.json(bed);
  } catch (e) {
    console.error("updateBedStatus error:", e);
    res.status(400).json({ message: e.message || "Invalid status update" });
  }
};

// Availability
export const availability = async (_req, res) => {
  try {
    let counter = await BedCounter.findOne({ key: "global" });
    if (!counter) {
      counter = await BedCounter.create({
        key: "global",
        total: 500,
        available: 500,
      });
    }
    res.json({ total: counter.total, available: counter.available });
  } catch (e) {
    console.error("availability error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

// Allot & Release
export const allot = async (req, res) => {
  const { patientId, doctorId, encounterId, bedId } = req.body;
  if (!patientId || !doctorId) {
    return res
      .status(400)
      .json({ message: "patientId and doctorId are required" });
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const counter = await getCounter(session);
    if (counter.available <= 0) {
      await session.abortTransaction();
      return res.status(409).json({ message: "No beds available" });
    }

    let bed;
    if (bedId) {
      bed = await Bed.findOne({ _id: bedId, status: "available" }).session(
        session
      );
      if (!bed) {
        await session.abortTransaction();
        return res
          .status(409)
          .json({ message: "Requested bed is not available" });
      }
    } else {
      bed = await Bed.findOne({ status: "available" })
        .sort({ code: 1 })
        .session(session);
      if (!bed) {
        await session.abortTransaction();
        return res.status(409).json({ message: "No beds available" });
      }
    }

    bed.status = "occupied";
    if (encounterId) bed.currentEncounter = encounterId;
    await bed.save({ session });

    counter.available = Math.max(0, counter.available - 1);
    await counter.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      message: "Bed allotted",
      bed: {
        _id: bed._id,
        code: bed.code,
        status: bed.status,
        ward: bed.ward,
        currentEncounter: bed.currentEncounter || null,
      },
    });
  } catch (e) {
    console.error("allot error:", e);
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Server error" });
  }
};

export const release = async (req, res) => {
  const { bedId } = req.body;
  if (!bedId) return res.status(400).json({ message: "bedId is required" });

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const bed = await Bed.findById(bedId).session(session);
    if (!bed) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Bed not found" });
    }
    if (bed.status === "available") {
      await session.abortTransaction();
      return res.status(400).json({ message: "Bed already available" });
    }

    bed.status = "available";
    bed.currentEncounter = null;
    await bed.save({ session });

    const counter = await getCounter(session);
    counter.available = Math.min(counter.total, counter.available + 1);
    await counter.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.json({ message: "Bed released" });
  } catch (e) {
    console.error("release error:", e);
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Server error" });
  }
};

// Seed N beds (default 500)
export const seed = async (req, res) => {
  try {
    const N = Number(req.body?.count || 500);

    let ward = await Ward.findOne({ name: "General Ward" });
    if (!ward)
      ward = await Ward.create({
        name: "General Ward",
        type: "general",
        floor: 1,
      });

    const existing = await Bed.countDocuments({ ward: ward._id });
    if (existing >= N) {
      const availableCount = await Bed.countDocuments({ status: "available" });
      await BedCounter.findOneAndUpdate(
        { key: "global" },
        { $set: { total: N, available: availableCount } },
        { upsert: true }
      );
      return res.json({
        message: "Seed skipped; enough beds exist",
        totalBeds: existing,
      });
    }

    const toCreate = [];
    for (let i = existing + 1; i <= N; i++) {
      const code = `G-${String(i).padStart(3, "0")}`;
      toCreate.push({ code, ward: ward._id, status: "available" });
    }
    if (toCreate.length) {
      await Bed.insertMany(toCreate, { ordered: false });
    }

    const availableCount = await Bed.countDocuments({ status: "available" });
    await BedCounter.findOneAndUpdate(
      { key: "global" },
      { $set: { total: N, available: availableCount } },
      { upsert: true }
    );

    res.json({
      message: `Seeded up to ${N} beds`,
      total: N,
      available: availableCount,
    });
  } catch (e) {
    console.error("seed error:", e);
    res.status(500).json({ message: "Seed failed" });
  }
};
