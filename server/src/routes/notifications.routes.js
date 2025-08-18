// server/src/routes/notifications.routes.js
import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { allow } from "../middleware/roles.js";
import * as C from "../controllers/notifications.controller.js";

const r = Router();

// List inbox (current user + broadcasts)
r.get("/", auth(), C.list);

// Create (restrict to admin/reception, adjust as needed)
r.post("/", auth(), allow("admin", "reception"), C.createOne);

// Mark read/unread
r.patch("/:id/read", auth(), C.markRead);

// Delete (restrict to admin)
r.delete("/:id", auth(), allow("admin"), C.remove);

export default r;
