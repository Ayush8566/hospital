// server/src/routes/beds.routes.js
import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { allow } from "../middleware/roles.js";
import * as C from "../controllers/beds.controller.js";

const r = Router();

// Read
r.get("/wards", auth(), C.wards);
r.get("/beds", auth(), C.beds);

// Availability
r.get("/availability", auth(), C.availability);

// Write (restrict as needed)
r.post("/wards", auth(), allow("admin", "ot", "reception"), C.createWard);
r.post("/beds", auth(), allow("admin", "ot", "reception"), C.createBed);
r.patch(
  "/beds/:id/status",
  auth(),
  allow("admin", "ot", "reception"),
  C.updateBedStatus
);

// Allotment
r.post(
  "/allot",
  auth(),
  allow("admin", "doctor", "nurse", "reception"),
  C.allot
);
r.post(
  "/release",
  auth(),
  allow("admin", "doctor", "nurse", "reception"),
  C.release
);

// One-time seed
r.post("/seed", auth(), allow("admin"), C.seed);

export default r;
