import mongoose from "mongoose";

export const TASK_STATUSES = ["Pending", "In Progress", "Completed"];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    status: { type: String, enum: TASK_STATUSES, default: "Pending" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: "Donation", default: null },
    ngoId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    pickupLocation: { type: String, trim: true, default: "" },
    completedAt: { type: Date, default: null },
    attachmentUrl: { type: String, default: "" },
    attachmentPublicId: { type: String, default: "" },
  },
  { timestamps: true }
);

const Task = mongoose.model("Task", taskSchema);
export default Task;
