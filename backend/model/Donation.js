import mongoose from "mongoose";

export const DONATION_CATEGORIES = [
  "Cooked Meals",
  "Bakery & Bread",
  "Fresh Produce",
  "Packaged Dry Goods",
];

export const DONATION_STATUSES = [
  "Available",
  "Reserved",
  "Pickup Scheduled",
  "Picked Up",
  "Delivered",
  "Expired",
  "Cancelled",
];

const donationSchema = new mongoose.Schema(
  {
    foodItem: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    category: { type: String, enum: DONATION_CATEGORIES, required: true },
    quantityKg: { type: Number, required: true, min: 1, max: 500 },
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    donorEmail: { type: String, required: true, trim: true, lowercase: true },
    imageUrl: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    pickupAddress: { type: String, trim: true, default: "" },
    preparationDate: { type: Date, default: null },
    expiryDate: { type: Date, default: null },
    availableUntil: { type: Date, default: null },
    status: { type: String, enum: DONATION_STATUSES, default: "Available" },
    reservedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

const Donation = mongoose.model("Donation", donationSchema);
export default Donation;
