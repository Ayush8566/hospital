// server/src/routes/appointments.routes.js
import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/appointments.controller.js";

const r = Router();

// List appointments (supports from,to,doctor)
// Example: GET /api/appointments?from=2025-08-18T00:00:00.000Z&to=2025-08-19T00:00:00.000Z
r.get("/", auth(), C.list);

// Create appointment
r.post("/", auth(), C.create);

// Update status
r.patch("/:id/status", auth(), C.updateStatus);

export default r;
