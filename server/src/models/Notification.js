import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    to: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    title: String,
    body: String,
    read: { type: Boolean, default: false },
    channel: {
      type: String,
      enum: ["inbox", "sms", "email"],
      default: "inbox",
    },
  },
  { timestamps: true }
);

const AuditLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    action: String,
    entity: String,
    refId: String,
    meta: Object,
  },
  { timestamps: true }
);

export const Notification = mongoose.model("Notification", NotificationSchema);
export const AuditLog = mongoose.model("AuditLog", AuditLogSchema);
