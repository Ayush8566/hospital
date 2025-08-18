// server/src/models/Notification.js
import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    to: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // null = broadcast
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false, index: true },
    channel: {
      type: String,
      enum: ["inbox", "sms", "email"],
      default: "inbox",
      index: true,
    },
  },
  { timestamps: true }
);

NotificationSchema.index({ createdAt: -1 });

const AuditLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    action: { type: String, trim: true },
    entity: { type: String, trim: true },
    refId: { type: String, trim: true },
    meta: { type: Object, default: {} },
  },
  { timestamps: true }
);

export const Notification =
  mongoose.models.Notification ||
  mongoose.model("Notification", NotificationSchema);

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", AuditLogSchema);

export default Notification;
