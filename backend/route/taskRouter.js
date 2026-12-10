import express from "express";
import upload from "../middleware/upload.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controller/taskController.js";

const router = express.Router();

router.get("/", requireAuth, getTasks);
router.post("/", requireAuth, requireRole("Donor", "NGO", "Admin"), upload.single("attachment"), createTask);
router.get("/:id", requireAuth, getTaskById);
router.put("/:id", requireAuth, updateTask);
router.delete("/:id", requireAuth, requireRole("Admin", "NGO", "Donor"), deleteTask);

export default router;
