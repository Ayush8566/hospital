// server/src/routes/labs.routes.js
import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/labs.controller.js"; // plural matches file above

const r = Router();

// Tests endpoints (frontend calls /labs/tests)
r.get("/tests", auth(), C.catalog);
r.post("/tests", auth(), C.createTest);

// Orders endpoints
r.get("/orders", auth(), C.listOrders);
r.post("/orders", auth(), C.order);
r.patch("/orders/:id", auth(), C.updateResult);

export default r;
