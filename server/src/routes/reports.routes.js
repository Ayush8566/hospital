import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/reports.controller.js";
const r = Router();
r.get("/kpis", auth(), C.kpis);
export default r;
