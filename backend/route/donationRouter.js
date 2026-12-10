import express from "express";
import validateSchema from "../middleware/validateSchema.js";
import upload from "../middleware/upload.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  getDonations,
  addDonation,
  getDonation,
  reserveDonation,
  updateDonation,
  deleteDonation,
} from "../controller/DonationController.js";

const router = express.Router();

router.get("/", requireAuth, getDonations);
router.post("/", requireAuth, requireRole("Donor", "Admin"), upload.single("image"), validateSchema, addDonation);
router.get("/:id", requireAuth, getDonation);
router.post("/:id/reserve", requireAuth, requireRole("NGO", "Admin"), reserveDonation);
router.put("/:id", requireAuth, validateSchema, updateDonation);
router.delete("/:id", requireAuth, deleteDonation);

export default router;
