// server/src/utils/constants.js
export const Roles = {
  ADMIN: "admin",
  DOCTOR: "doctor",
  NURSE: "nurse",
  RECEPTION: "reception",
  PHARMACY: "pharmacy",
  LAB: "lab",
  RADIOLOGY: "radiology",
  BILLING: "billing",
  INSURANCE: "insurance",
  OT: "ot",
  USER: "user", // added generic user role
};

export const Genders = ["male", "female", "other"];

export const AppointmentStatus = [
  "scheduled",
  "checkedin",
  "completed",
  "cancelled",
  "no-show",
];

export const EncounterType = ["OPD", "IPD", "ED"];

export const BedStatus = ["available", "occupied", "cleaning", "maintenance"];

export const ClaimStatus = [
  "draft",
  "submitted",
  "approved",
  "rejected",
  "paid",
];
