import express from "express";
import { requireAuth } from "../middleware/auth.js";
import aiRateLimiter from "../middleware/aiRateLimiter.js";
import { postAiChat, postImproveDonation } from "../controller/aiController.js";

const router = express.Router();

router.post("/chat", requireAuth, aiRateLimiter, postAiChat);
router.post("/improve-donation", requireAuth, aiRateLimiter, postImproveDonation);

export default router;
