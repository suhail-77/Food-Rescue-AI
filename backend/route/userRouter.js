import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
} from "../controller/userController.js";

const router = express.Router();

router.get("/", requireAuth, getUsers);
router.post("/", requireAuth, requireRole("Admin"), createUser);
router.get("/:id", requireAuth, getUserById);
router.put("/:id", requireAuth, requireRole("Admin"), updateUser);
router.delete("/:id", requireAuth, requireRole("Admin"), deleteUser);

export default router;
