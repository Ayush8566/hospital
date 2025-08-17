import { Notification } from "../models/Notification.js";

export const inbox = async (req, res, next) => {
  try {
    res.json(await Notification.find({ to: req.user.id }).sort("-createdAt"));
  } catch (e) {
    next(e);
  }
};

export const send = async (req, res, next) => {
  try {
    const { to, title, body, channel = "inbox" } = req.body;
    const n = await Notification.create({ to, title, body, channel });
    res.status(201).json(n);
  } catch (e) {
    next(e);
  }
};

export const markRead = async (req, res, next) => {
  try {
    res.json(
      await Notification.findByIdAndUpdate(
        req.params.id,
        { read: true },
        { new: true }
      )
    );
  } catch (e) {
    next(e);
  }
};
