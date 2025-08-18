import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import compression from "compression";
import rateLimit from "express-rate-limit";

import { ENV } from "./config/env.js";
import routes from "./routes/index.js";
import bedsRoutes from "./routes/beds.routes.js"; // ADD THIS
import { errorHandler } from "./middleware/error.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: ENV.CORS_ORIGIN, credentials: true }));
app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

app.get("/health", (req, res) => res.json({ ok: true }));

// Existing API routes bundle
app.use("/api", routes);

// Mount IPD (beds/wards) endpoints explicitly
// This makes these URLs available:
// GET  /api/ipd/wards
// POST /api/ipd/wards
// GET  /api/ipd/beds
// POST /api/ipd/beds
// PATCH /api/ipd/beds/:id/status
app.use("/api/ipd", bedsRoutes);

app.use(errorHandler);

export default app;
