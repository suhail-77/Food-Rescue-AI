import Donation, { DONATION_CATEGORIES, DONATION_STATUSES } from "../model/Donation.js";
import cloudinary, { isCloudinaryConfigured } from "../config/cloudinary.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";

const VALID_TRANSITIONS = {
  Available: ["Available", "Reserved", "Expired", "Cancelled"],
  Reserved: ["Reserved", "Pickup Scheduled", "Picked Up", "Cancelled", "Available"],
  "Pickup Scheduled": ["Pickup Scheduled", "Picked Up", "Cancelled"],
  "Picked Up": ["Picked Up", "Delivered"],
  Delivered: ["Delivered"],
  Expired: ["Expired"],
  Cancelled: ["Cancelled"],
};

const sanitizeDonationForUser = (doc, user) => {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  const userId = String(user?._id || "");
  const donorId = String(obj.donorId?._id || obj.donorId || "");
  const reservedId = String(obj.reservedBy?._id || obj.reservedBy || "");
  const isPrivileged =
    user?.role === "Admin" ||
    (donorId && donorId === userId) ||
    (reservedId && reservedId === userId);

  if (!isPrivileged) {
    delete obj.donorEmail;
    delete obj.pickupAddress;
    if (obj.donorId && typeof obj.donorId === "object") {
      delete obj.donorId.email;
    }
  }
  return obj;
};

export const getDonations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && DONATION_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.category && DONATION_CATEGORIES.includes(req.query.category)) {
      filter.category = req.query.category;
    }
    if (typeof req.query.q === "string" && req.query.q.trim()) {
      const escaped = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.foodItem = { $regex: escaped, $options: "i" };
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));

    const donations = await Donation.find(filter)
      .populate("donorId", "name email role")
      .populate("reservedBy", "name email organizationName")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json(donations.map((d) => sanitizeDonationForUser(d, req.user)));
  } catch (err) {
    next(err);
  }
};

export const addDonation = async (req, res, next) => {
  try {
    let imageUrl = "";
    let imagePublicId = "";
    if (req.file) {
      if (!isCloudinaryConfigured()) {
        return res.status(400).json({
          success: false,
          message: "Image upload storage is not configured on this server.",
        });
      }
      const uploaded = await uploadToCloudinary(req.file.buffer, "food-donations");
      imageUrl = uploaded.secure_url;
      imagePublicId = uploaded.public_id;
    }

    const donation = await Donation.create({
      foodItem: req.body.foodItem,
      description: req.body.description || "",
      category: req.body.category,
      quantityKg: req.body.quantityKg,
      donorId: req.user._id,
      donorEmail: req.user.email,
      pickupAddress: req.body.pickupAddress || "",
      preparationDate: req.body.preparationDate || null,
      expiryDate: req.body.expiryDate || null,
      availableUntil: req.body.availableUntil || null,
      status: "Available",
      imageUrl,
      imagePublicId,
    });

    const populated = await Donation.findById(donation._id).populate("donorId", "name email role");
    res.status(201).json(sanitizeDonationForUser(populated, req.user));
  } catch (err) {
    next(err);
  }
};

export const getDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate("donorId", "name email role")
      .populate("reservedBy", "name email organizationName");
    if (!donation) return res.status(404).json({ message: "Donation not found", success: false });
    res.status(200).json(sanitizeDonationForUser(donation, req.user));
  } catch (err) {
    next(err);
  }
};

export const reserveDonation = async (req, res, next) => {
  try {
    const updated = await Donation.findOneAndUpdate(
      { _id: req.params.id, status: "Available" },
      { status: "Reserved", reservedBy: req.user._id },
      { new: true }
    )
      .populate("donorId", "name email role")
      .populate("reservedBy", "name email organizationName");

    if (!updated) {
      const exists = await Donation.findById(req.params.id);
      if (!exists) return res.status(404).json({ message: "Donation not found", success: false });
      return res.status(409).json({
        message: "Donation is no longer available for reservation",
        success: false,
      });
    }
    res.status(200).json(sanitizeDonationForUser(updated, req.user));
  } catch (err) {
    next(err);
  }
};

export const updateDonation = async (req, res, next) => {
  try {
    const existing = await Donation.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Donation not found", success: false });

    const isOwner = String(existing.donorId) === String(req.user._id);
    if (!isOwner && req.user.role !== "Admin") {
      return res.status(403).json({ message: "Not authorized to edit this donation", success: false });
    }

    if (req.body.status !== undefined) {
      const allowedNext = VALID_TRANSITIONS[existing.status] || [];
      if (!allowedNext.includes(req.body.status)) {
        return res.status(400).json({
          message: `Cannot change status from ${existing.status} to ${req.body.status}`,
          success: false,
        });
      }
    }

    const updates = {};
    if (req.body.foodItem !== undefined) updates.foodItem = req.body.foodItem;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.category !== undefined) updates.category = req.body.category;
    if (req.body.quantityKg !== undefined) updates.quantityKg = req.body.quantityKg;
    if (req.body.pickupAddress !== undefined) updates.pickupAddress = req.body.pickupAddress;
    if (req.body.status !== undefined) updates.status = req.body.status;

    const donation = await Donation.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate("donorId", "name email role")
      .populate("reservedBy", "name email organizationName");

    res.status(200).json(sanitizeDonationForUser(donation, req.user));
  } catch (err) {
    next(err);
  }
};

export const deleteDonation = async (req, res, next) => {
  try {
    const existing = await Donation.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Donation not found", success: false });

    const isOwner = String(existing.donorId) === String(req.user._id);
    if (!isOwner && req.user.role !== "Admin") {
      return res.status(403).json({ message: "Not authorized to delete this donation", success: false });
    }

    await Donation.findByIdAndDelete(req.params.id);
    if (existing.imagePublicId && isCloudinaryConfigured()) {
      await cloudinary.uploader.destroy(existing.imagePublicId).catch(() => {});
    }
    res.status(200).json({ message: "Deleted successfully", success: true });
  } catch (err) {
    next(err);
  }
};
