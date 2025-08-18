// server/src/controllers/dashboard.controller.js
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import { Bed } from "../models/Bed.js";
import { Invoice } from "../models/Invoice.js";

// If your Appointment uses another datetime field (e.g., scheduledAt), change it below.

const startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const endOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};
const firstOfMonth = (d = new Date()) => {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x;
};
const nextMonth = (d = new Date()) => {
  const x = new Date(d);
  x.setMonth(x.getMonth() + 1, 1);
  x.setHours(0, 0, 0, 0);
  return x;
};

// GET /api/dashboard/summary
export const summary = async (_req, res) => {
  try {
    const [totalPatients, todaysAppointments, availableBeds, revenueAgg] =
      await Promise.all([
        // Patients total
        Patient.estimatedDocumentCount().catch(() => 0),

        // Appointments today (change "date" to your datetime field if different)
        Appointment.countDocuments({
          date: { $gte: startOfDay(), $lt: endOfDay() },
        }).catch(() => 0),

        // Beds available
        Bed.countDocuments({ status: "available" }).catch(() => 0),

        // Revenue this month (sum of Invoice.total)
        Invoice.aggregate([
          { $match: { createdAt: { $gte: firstOfMonth(), $lt: nextMonth() } } },
          { $group: { _id: null, total: { $sum: "$total" } } },
        ]).catch(() => []),
      ]);

    const monthlyRevenue = revenueAgg?.[0]?.total || 0;

    res.json({
      totalPatients: Number(totalPatients || 0),
      todaysAppointments: Number(todaysAppointments || 0),
      availableBeds: Number(availableBeds || 0),
      monthlyRevenue: Number(monthlyRevenue || 0),
    });
  } catch (e) {
    console.error("dashboard.summary error:", e);
    res.json({
      totalPatients: 0,
      todaysAppointments: 0,
      availableBeds: 0,
      monthlyRevenue: 0,
    });
  }
};

// GET /api/dashboard/recent-patients?limit=10
export const recentPatients = async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 50);
    // Change selected fields if your patient schema differs
    const items = await Patient.find({})
      .select("firstName lastName mrn createdAt")
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json(items);
  } catch (e) {
    console.error("dashboard.recentPatients error:", e);
    res.json([]);
  }
};
