import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/insurance.controller.js";
const r = Router();
r.get("/", auth(), C.list);
r.post("/", auth(), C.create);
r.patch("/:id", auth(), C.update);
export default r;
