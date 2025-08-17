import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/billing.controller.js";
const r = Router();
r.get("/", auth(), C.listInvoices);
r.get("/:id", auth(), C.getInvoice);
r.post("/", auth(), C.createInvoice);
r.post("/:id/pay", auth(), C.pay);
export default r;
