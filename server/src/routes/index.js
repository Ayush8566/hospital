import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { allow } from "../middleware/roles.js";
import * as Auth from "../controllers/auth.controller.js";
import * as Patients from "../controllers/patients.controller.js";
import * as Appointments from "../controllers/appointments.controller.js";
import * as EMR from "../controllers/emr.controller.js";

import users from "./users.routes.js";
import encounters from "./encounters.routes.js";
import labs from "./labs.routes.js";
import radiology from "./radiology.routes.js";
import surgery from "./surgery.routes.js";
import billing from "./billing.routes.js";
import insurance from "./insurance.routes.js";
import pharmacy from "./pharmacy.routes.js";
import beds from "./beds.routes.js";
import notifications from "./notifications.routes.js";
import reports from "./reports.routes.js";
const r = Router();

import dashboard from "./dashboard.routes.js";
// ...
r.use("/dashboard", dashboard);

// Auth
r.post("/auth/register", Auth.register);
r.post("/auth/login", Auth.login);
r.get("/auth/me", auth(), Auth.me);

// Users
r.use("/users", users);
r.use("/reports", reports);
// Patients
r.get("/patients", auth(), Patients.list);
r.post("/patients", auth(), Patients.create);
r.get("/patients/:id", auth(), Patients.get);
r.put("/patients/:id", auth(), Patients.update);

// Appointments
r.get("/appointments", auth(), Appointments.list);
r.post(
  "/appointments",
  auth(),
  allow("reception", "doctor", "admin"),
  Appointments.create
);
r.patch("/appointments/:id/status", auth(), Appointments.updateStatus);

// EMR
r.get("/emr/:encounterId", auth(), EMR.getByEncounter);
r.post("/emr/:encounterId/notes", auth(), EMR.addNote);

// Modules
r.use("/encounters", encounters);
r.use("/labs", labs);
r.use("/radiology", radiology);
r.use("/surgery", surgery);
r.use("/billing", billing);
r.use("/insurance", insurance);
r.use("/pharmacy", pharmacy);
r.use("/beds", beds);
r.use("/notifications", notifications);

export default r;
