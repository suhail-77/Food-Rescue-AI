import { DONATION_CATEGORIES, DONATION_STATUSES } from "../model/Donation.js";

const validateSchema = (req, res, next) => {
  const isUpdate = req.method === "PUT" || req.method === "PATCH";
  const { foodItem, category, quantityKg, status } = req.body;

  if (!isUpdate || foodItem !== undefined) {
    if (typeof foodItem !== "string" || !foodItem.trim() || foodItem.trim().length > 120) {
      return res.status(400).json({
        message: "foodItem is required and must be under 120 characters",
        success: false,
      });
    }
    req.body.foodItem = foodItem.trim();
  }

  if (!isUpdate || category !== undefined) {
    if (typeof category !== "string" || !DONATION_CATEGORIES.includes(category.trim())) {
      return res.status(400).json({
        message: `category must be one of: ${DONATION_CATEGORIES.join(", ")}`,
        success: false,
      });
    }
    req.body.category = category.trim();
  }

  if (!isUpdate || quantityKg !== undefined) {
    const qty = Number(quantityKg);
    if (Number.isNaN(qty) || qty < 1 || qty > 500) {
      return res.status(400).json({
        message: "quantityKg must be a number between 1 and 500",
        success: false,
      });
    }
    req.body.quantityKg = qty;
  }

  if (status !== undefined) {
    if (!DONATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: "invalid donation status", success: false });
    }
  }

  if (typeof req.body.description === "string") {
    req.body.description = req.body.description.trim().slice(0, 500);
  }
  if (typeof req.body.pickupAddress === "string") {
    req.body.pickupAddress = req.body.pickupAddress.trim().slice(0, 200);
  }

  next();
};

export default validateSchema;
