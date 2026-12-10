import { chatWithRescueAi, improveDonationDraft } from "../services/aiService.js";
import { DONATION_CATEGORIES } from "../model/Donation.js";

export const postAiChat = async (req, res, next) => {
  try {
    const { message, conversationId } = req.body;
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ success: false, message: "Message is required" });
    }
    if (message.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message exceeds maximum length of 1000 characters",
      });
    }

    const result = await chatWithRescueAi({
      message: message.trim(),
      conversationId,
      user: req.user,
    });

    res.status(200).json({
      success: true,
      reply: result.reply,
      conversationId: result.conversationId,
      mode: result.mode,
    });
  } catch (err) {
    next(err);
  }
};

export const postImproveDonation = async (req, res, next) => {
  try {
    const { foodItem, quantityKg, category } = req.body;
    if (typeof foodItem !== "string" || !foodItem.trim() || foodItem.trim().length > 120) {
      return res.status(400).json({
        success: false,
        message: "foodItem is required and must be under 120 characters",
      });
    }

    if (quantityKg !== undefined && quantityKg !== "") {
      const qty = Number(quantityKg);
      if (Number.isNaN(qty) || qty < 1 || qty > 500) {
        return res.status(400).json({
          success: false,
          message: "quantityKg must be a number between 1 and 500",
        });
      }
    }

    if (category !== undefined && category !== "" && !DONATION_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `category must be one of: ${DONATION_CATEGORIES.join(", ")}`,
      });
    }

    const suggestion = await improveDonationDraft({
      foodItem: foodItem.trim(),
      quantityKg,
      category,
    });

    res.status(200).json({ success: true, suggestion });
  } catch (err) {
    next(err);
  }
};
