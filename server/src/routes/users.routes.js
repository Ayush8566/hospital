// server/src/routes/users.routes.js
import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { allow } from "../middleware/roles.js";
import * as C from "../controllers/users.controller.js";
import User from "../models/User.js";

const r = Router();

/**
 * GET /api/users/doctors
 * Query params:
 *  - q: string (optional, case-insensitive search by name)
 *  - department: string (optional)
 *  - limit: number (default 50, max 200)
 *  - page: number (default 1)
 * Returns: { items, total, page, limit }
 */
r.get("/doctors", auth(), async (req, res) => {
  try {
    const { q, department } = req.query || {};
    const limit = Math.min(Math.max(Number(req.query.limit || 50), 1), 200);
    const page = Math.max(Number(req.query.page || 1), 1);
    const skip = (page - 1) * limit;

    const query = { role: "doctor" };
    if (department) query.department = department;
    if (q && String(q).trim().length > 0) {
      query.name = { $regex: String(q).trim(), $options: "i" };
    }

    const [items, total] = await Promise.all([
      User.find(query)
        .select("_id name department role email")
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(query),
    ]);

    res.json({ items, total, page, limit });
  } catch (e) {
    console.error("users.doctors error:", e);
    res.status(500).json({ message: "Server error" });
  }
});

/* Admin-only originals */
r.get("/", auth(), allow("admin"), C.list);
r.get("/:id", auth(), allow("admin"), C.get);
r.put("/:id", auth(), allow("admin"), C.update);
r.post("/change-password", auth(), C.changePassword);

export default r;
