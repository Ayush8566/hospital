// server/src/controllers/analytics.controller.js
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import { Bed } from "../models/Bed.js";
import { Invoice } from "../models/Invoice.js";

// Helper: safe number
const N = (v) => Number(v || 0);

// GET /api/analytics/summary
export const summary = async (_req, res) => {
  try {
    const [patients, apptsToday, bedsAvailAgg, revenueAgg] = await Promise.all([
      Patient.estimatedDocumentCount().catch(() => 0),
      Appointment.countDocuments({
        date: { $gte: startOfDay(new Date()), $lt: endOfDay(new Date()) },
      }).catch(() => 0),
      Bed.countDocuments({ status: "available" }).catch(() => 0),
      Invoice.aggregate([
        {
          $match: {
            createdAt: {
              $gte: firstOfMonth(new Date()),
              $lt: nextMonth(new Date()),
            },
          },
        },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]).catch(() => []),
    ]);

    const revenue = revenueAgg?.[0]?.total || 0;

    return res.json({
      totalPatients: N(patients),
      appointmentsToday: N(apptsToday),
      availableBeds: N(bedsAvailAgg),
      monthlyRevenue: N(revenue),
    });
  } catch (e) {
    console.error("analytics.summary error:", e);
    return res.json({
      totalPatients: 0,
      appointmentsToday: 0,
      availableBeds: 0,
      monthlyRevenue: 0,
    });
  }
};

// GET /api/analytics/trends?days=7
export const trends = async (req, res) => {
  try {
    const days = Math.min(Math.max(Number(req.query.days || 7), 1), 30);

    const since = daysAgo(days - 1);
    const [patientsSeries, apptSeries, revenueSeries] = await Promise.all([
      dailyCount(Patient, "createdAt", since),
      dailyCount(Appointment, "date", since),
      dailySum(Invoice, "createdAt", "total", since),
    ]);

    return res.json({
      days,
      patientsSeries,
      apptSeries,
      revenueSeries,
    });
  } catch (e) {
    console.error("analytics.trends error:", e);
    return res.json({
      days: 7,
      patientsSeries: [],
      apptSeries: [],
      revenueSeries: [],
    });
  }
};

// Helpers: dates
function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}
function firstOfMonth(d) {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x;
}
function nextMonth(d) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + 1, 1);
  x.setHours(0, 0, 0, 0);
  return x;
}
function daysAgo(n) {
  const x = new Date();
  x.setDate(x.getDate() - n);
  x.setHours(0, 0, 0, 0);
  return x;
}

// Helpers: daily aggregations
async function dailyCount(Model, dateField, since) {
  try {
    const rows = await Model.aggregate([
      { $match: { [dateField]: { $gte: since } } },
      {
        $group: {
          _id: {
            y: { $year: `$${dateField}` },
            m: { $month: `$${dateField}` },
            d: { $dayOfMonth: `$${dateField}` },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.y": 1, "_id.m": 1, "_id.d": 1 } },
    ]);
    return rows.map((r) => ({
      date: `${r._id.y}-${String(r._id.m).padStart(2, "0")}-${String(
        r._id.d
      ).padStart(2, "0")}`,
      value: r.count,
    }));
  } catch {
    return [];
  }
}

async function dailySum(Model, dateField, sumField, since) {
  try {
    const rows = await Model.aggregate([
      { $match: { [dateField]: { $gte: since } } },
      {
        $group: {
          _id: {
            y: { $year: `$${dateField}` },
            m: { $month: `$${dateField}` },
            d: { $dayOfMonth: `$${dateField}` },
          },
          sum: { $sum: `$${sumField}` },
        },
      },
      { $sort: { "_id.y": 1, "_id.m": 1, "_id.d": 1 } },
    ]);
    return rows.map((r) => ({
      date: `${r._id.y}-${String(r._id.m).padStart(2, "0")}-${String(
        r._id.d
      ).padStart(2, "0")}`,
      value: r.sum,
    }));
  } catch {
    return [];
  }
}
