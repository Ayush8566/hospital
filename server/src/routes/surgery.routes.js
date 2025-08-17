import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/surgery.controller.js";
const r = Router();
r.get("/", auth(), C.list);
r.post("/", auth(), C.schedule);
r.patch("/:id", auth(), C.update);
export default r;
