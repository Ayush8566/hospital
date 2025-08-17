import User from "../models/User.js";
import createError from "http-errors";

export const list = async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).select("-password").sort("name");
    res.json(users);
  } catch (e) {
    next(e);
  }
};

export const get = async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id).select("-password");
    if (!u) throw createError(404, "User not found");
    res.json(u);
  } catch (e) {
    next(e);
  }
};

export const update = async (req, res, next) => {
  try {
    const { name, phone, department, active, role } = req.body;
    const u = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, department, active, role },
      { new: true }
    ).select("-password");
    res.json(u);
  } catch (e) {
    next(e);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { current, nextPw } = req.body;
    const u = await User.findById(req.user.id).select("+password");
    if (!(await u.compare(current)))
      throw createError(400, "Wrong current password");
    u.password = nextPw;
    await u.save();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
};
