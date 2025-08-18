// server/src/controllers/appointments.controller.js
import Appointment from "../models/Appointment.js";

export const list = async (req, res, next) => {
  try {
    const { from, to, doctor } = req.query;
    const filter = {};
    if (from || to) filter.start = {};
    if (from) filter.start.$gte = new Date(from);
    if (to) filter.start.$lte = new Date(to);
    if (doctor) filter.doctor = doctor;

    const items = await Appointment.find(filter)
      .populate("patient", "firstName lastName mrn")
      .populate("doctor", "name");

    res.json(items);
  } catch (e) {
    next(e);
  }
};

export const create = async (req, res, next) => {
  try {
    const appt = await Appointment.create(req.body);
    res.status(201).json(appt);
  } catch (e) {
    next(e);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(appt);
  } catch (e) {
    next(e);
  }
};
