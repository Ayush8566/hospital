import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/notifications.controller.js";
const r = Router();
r.get("/", auth(), C.inbox);
r.post("/", auth(), C.send);
r.post("/:id/read", auth(), C.markRead);
export default r;
