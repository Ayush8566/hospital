// server/src/models/User.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Roles } from "../utils/constants.js";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    // Added default to Roles.USER (optional but recommended)
    role: {
      type: String,
      enum: Object.values(Roles),
      required: true,
      default: Roles.USER,
    },
    phone: String,
    department: String,
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.compare = function (pw) {
  return bcrypt.compare(pw, this.password);
};

export default mongoose.model("User", UserSchema);
