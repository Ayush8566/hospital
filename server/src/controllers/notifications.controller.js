// server/src/controllers/notifications.controller.js
import { Notification } from "../models/Notification.js";

/**
 * GET /api/notifications
 * Query:
 *  - read: "true" | "false" (optional)
 *  - channel: "inbox" | "sms" | "email" (optional)
 *  - limit, page (optional)
 * Behavior:
 *  - returns notifications targeted to the current user OR broadcast (to:null)
 */
export const list = async (req, res) => {
  try {
    const { read, channel, limit = 50, page = 1 } = req.query || {};
    const q = { $or: [{ to: null }, { to: req.user?._id }] };
    if (typeof read !== "undefined") q.read = String(read) === "true";
    if (channel) q.channel = channel;

    const skip = (Number(page) - 1) * Number(limit);

    const [items, total] = await Promise.all([
      Notification.find(q)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Notification.countDocuments(q),
    ]);

    res.json({ items, total, page: Number(page), limit: Number(limit) });
  } catch (e) {
    console.error("notifications.list error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * POST /api/notifications
 * Body: { to?, title, body, channel? }
 * If `to` omitted → broadcast to all (to:null)
 */
export const createOne = async (req, res) => {
  try {
    const { to, title, body, channel = "inbox" } = req.body || {};
    if (!title || !body) {
      return res.status(400).json({ message: "title and body are required" });
    }
    const n = await Notification.create({
      to: to || null,
      title,
      body,
      channel,
    });
    res.status(201).json(n);
  } catch (e) {
    console.error("notifications.createOne error:", e);
    res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

/**
 * PATCH /api/notifications/:id/read
 * Body: { read: boolean }
 * Supports marking read or unread
 */
export const markRead = async (req, res) => {
  try {
    const { read } = req.body || {};
    const n = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: Boolean(read) },
      { new: true }
    );
    if (!n) return res.status(404).json({ message: "Not found" });
    res.json(n);
  } catch (e) {
    console.error("notifications.markRead error:", e);
    res.status(400).json({ message: e.message || "Invalid payload" });
  }
};

/**
 * DELETE /api/notifications/:id
 */
export const remove = async (req, res) => {
  try {
    const n = await Notification.findByIdAndDelete(req.params.id);
    if (!n) return res.status(404).json({ message: "Not found" });
    res.json({ ok: true });
  } catch (e) {
    console.error("notifications.remove error:", e);
    res.status(400).json({ message: e.message || "Invalid payload" });
  }
};
