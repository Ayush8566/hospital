import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/radiology.controller.js";

const r = Router();

r.get("/studies", auth(), C.catalog);
r.post("/studies", auth(), C.createStudy);
r.get("/orders", auth(), C.listOrders);
r.post("/orders", auth(), C.order);

export default r;
