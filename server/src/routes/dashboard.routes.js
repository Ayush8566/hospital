// server/src/routes/dashboard.routes.js
import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/dashboard.controller.js";

const r = Router();

r.get("/summary", auth(), C.summary);
r.get("/recent-patients", auth(), C.recentPatients);

export default r;
