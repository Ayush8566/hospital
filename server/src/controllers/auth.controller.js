import User from "../models/User.js";
import { signToken } from "../utils/jwt.js";
import createError from "http-errors";

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) throw createError(409, "Email already registered");
    const user = await User.create({ name, email, password, role });
    res.json({ id: user._id });
  } catch (e) {
    next(e);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, active: true }).select(
      "+password"
    );
    if (!user || !(await user.compare(password)))
      throw createError(401, "Invalid credentials");
    const token = signToken({ id: user._id, role: user.role, name: user.name });
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        email: user.email,
      },
    });
  } catch (e) {
    next(e);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json(user);
  } catch (e) {
    next(e);
  }
};
