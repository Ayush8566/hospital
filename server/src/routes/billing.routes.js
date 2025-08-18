// server/src/routes/billing.routes.js
import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as C from "../controllers/billing.controller.js";

const r = Router();

// List all invoices (optionally filter by encounter)
r.get("/", auth(), C.listInvoices);

// Get one invoice
r.get("/:id", auth(), C.getInvoice);

// Create new invoice
r.post("/", auth(), C.createInvoice);

// Record a payment for an invoice
r.post("/:id/pay", auth(), C.pay);

export default r;
