// server/src/routes/analytics.routes.js
import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/analytics.controller.js";

const r = Router();

r.get("/summary", auth(), C.summary);
r.get("/trends", auth(), C.trends);

export default r;
