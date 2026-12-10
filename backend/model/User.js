import mongoose from "mongoose";

export const USER_ROLES = ["Donor", "NGO", "Volunteer", "Admin"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, required: true, default: "Donor" },
    organizationName: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
