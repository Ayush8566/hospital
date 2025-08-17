import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import { Invoice, Payment } from "../models/Invoice.js";

export const kpis = async (req, res, next) => {
  try {
    const totalPatients = await Patient.countDocuments();
    const upcomingAppointments = await Appointment.countDocuments({
      start: { $gte: new Date() },
    });
    const revenue =
      (
        await Payment.aggregate([
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ])
      )[0]?.total || 0;
    res.json({ totalPatients, upcomingAppointments, revenue });
  } catch (e) {
    next(e);
  }
};
