import mongoose from "mongoose";
import Task, { TASK_STATUSES } from "../model/Task.js";
import cloudinary, { isCloudinaryConfigured } from "../config/cloudinary.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";

const populateTaskQuery = (query) =>
  query
    .populate("userId", "name role")
    .populate("ngoId", "name organizationName")
    .populate("donationId", "foodItem category quantityKg status");

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await populateTaskQuery(Task.find().sort({ createdAt: -1 }));
    res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { title, description, status, userId, ngoId, donationId, pickupLocation } = req.body;
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Task title is required", success: false });
    }
    if (status && !TASK_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid task status", success: false });
    }
    for (const [label, idVal] of [["userId", userId], ["ngoId", ngoId], ["donationId", donationId]]) {
      if (idVal && !mongoose.Types.ObjectId.isValid(idVal)) {
        return res.status(400).json({ message: `Invalid ${label}`, success: false });
      }
    }

    let attachmentUrl = "";
    let attachmentPublicId = "";
    if (req.file) {
      if (!isCloudinaryConfigured()) {
        return res.status(400).json({
          success: false,
          message: "Image upload storage is not configured on this server.",
        });
      }
      const uploadResult = await uploadToCloudinary(req.file.buffer, "task-attachments");
      attachmentUrl = uploadResult.secure_url;
      attachmentPublicId = uploadResult.public_id;
    }

    const created = await Task.create({
      title: title.trim(),
      description: typeof description === "string" ? description.trim() : "",
      status: status || "Pending",
      createdBy: req.user._id,
      ...(userId && { userId }),
      ...(ngoId && { ngoId }),
      ...(donationId && { donationId }),
      pickupLocation: typeof pickupLocation === "string" ? pickupLocation.trim() : "",
      completedAt: status === "Completed" ? new Date() : null,
      attachmentUrl,
      attachmentPublicId,
    });

    const task = await populateTaskQuery(Task.findById(created._id));
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await populateTaskQuery(Task.findById(req.params.id));
    if (!task) return res.status(404).json({ message: "Task not found", success: false });
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Task not found", success: false });

    const callerId = String(req.user._id);
    const isAdmin = req.user.role === "Admin";
    const isCreator = existing.createdBy && String(existing.createdBy) === callerId;
    const isAssignedVolunteer = existing.userId && String(existing.userId) === callerId;

    if (!isAdmin && !isCreator && !isAssignedVolunteer) {
      return res.status(403).json({ message: "Not authorized to update this task", success: false });
    }

    const updates = {};
    if (isAdmin || isCreator) {
      if (typeof req.body.title === "string" && req.body.title.trim()) updates.title = req.body.title.trim();
      if (typeof req.body.description === "string") updates.description = req.body.description.trim();
      if (typeof req.body.pickupLocation === "string") updates.pickupLocation = req.body.pickupLocation.trim();
    }

    if (req.body.status !== undefined) {
      if (!TASK_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid task status", success: false });
      }
      if (req.body.status === "Completed" && !isAdmin && !isAssignedVolunteer && existing.userId) {
        return res.status(403).json({
          message: "Only the assigned volunteer or Admin can complete this task",
          success: false,
        });
      }
      updates.status = req.body.status;
      updates.completedAt = req.body.status === "Completed" ? new Date() : null;
    }

    if (isAdmin) {
      for (const [label, idVal] of [["userId", req.body.userId], ["ngoId", req.body.ngoId], ["donationId", req.body.donationId]]) {
        if (idVal !== undefined) {
          if (idVal && !mongoose.Types.ObjectId.isValid(idVal)) {
            return res.status(400).json({ message: `Invalid ${label}`, success: false });
          }
          updates[label] = idVal || null;
        }
      }
    }

    const task = await populateTaskQuery(
      Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
    );
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Task not found", success: false });

    const isAdmin = req.user.role === "Admin";
    const isCreator = existing.createdBy && String(existing.createdBy) === String(req.user._id);
    if (!isAdmin && !isCreator) {
      return res.status(403).json({ message: "Not authorized to delete this task", success: false });
    }

    await Task.findByIdAndDelete(req.params.id);
    if (existing.attachmentPublicId && isCloudinaryConfigured()) {
      await cloudinary.uploader.destroy(existing.attachmentPublicId).catch(() => {});
    }

    res.status(200).json({ message: "Deleted successfully", success: true });
  } catch (err) {
    next(err);
  }
};
