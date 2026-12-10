import crypto from "node:crypto";
import { getAiConfig } from "../config/aiConfig.js";
import { buildRescueAiSystemPrompt } from "../utils/aiSystemPrompt.js";
import { getControlledPlatformContext } from "./platformContextService.js";
import { DONATION_CATEGORIES } from "../model/Donation.js";

const conversationStore = new Map();
const MAX_HISTORY_MESSAGES = 10;
const MAX_CONVERSATIONS = 200;
const CONVERSATION_TTL_MS = 30 * 60 * 1000;

const pruneConversations = () => {
  const now = Date.now();
  for (const [key, entry] of conversationStore.entries()) {
    if (now - entry.updatedAt > CONVERSATION_TTL_MS) {
      conversationStore.delete(key);
    }
  }
  while (conversationStore.size >= MAX_CONVERSATIONS) {
    const oldestKey = conversationStore.keys().next().value;
    if (!oldestKey) break;
    conversationStore.delete(oldestKey);
  }
};

const makeStoreKey = (user, conversationId) => {
  const uid = user?._id ? String(user._id) : "anon";
  return `${uid}:${conversationId}`;
};

const getConversationHistory = (key) => {
  const entry = conversationStore.get(key);
  if (!entry) return [];
  if (Date.now() - entry.updatedAt > CONVERSATION_TTL_MS) {
    conversationStore.delete(key);
    return [];
  }
  return entry.messages;
};

const appendToHistory = (key, role, content) => {
  pruneConversations();
  const messages = [...getConversationHistory(key), { role, content }];
  if (messages.length > MAX_HISTORY_MESSAGES) {
    messages.splice(0, messages.length - MAX_HISTORY_MESSAGES);
  }
  conversationStore.set(key, { messages, updatedAt: Date.now() });
};

const buildPolicyFallbackReply = (message, user, ctx) => {
  const lower = message.toLowerCase();

  if (
    lower.includes("spoil") ||
    lower.includes("rotten") ||
    lower.includes("expired") ||
    lower.includes("mold") ||
    lower.includes("safe to eat")
  ) {
    return "Please do not donate spoiled, contaminated, or improperly stored food. RescueAI cannot verify food safety from a description—when in doubt, withhold the donation and consult a local food-safety authority.";
  }

  const kgMatch = lower.match(/(\d+(?:\.\d+)?)\s*kg/);
  if (kgMatch || lower.includes("serve") || lower.includes("people") || lower.includes("serving")) {
    const kg = kgMatch ? Math.min(500, Math.max(1, Number(kgMatch[1]))) : 10;
    const minServings = Math.round(kg * 2.5);
    const maxServings = Math.round(kg * 4);
    return `As an estimate (assuming ~250–400 g per meal depending on portion size and side dishes), ${kg} kg of prepared food may serve approximately ${minServings}–${maxServings} people. This is an estimate rather than a confirmed count.`;
  }

  if (lower.includes("categor")) {
    return `Hyperlocal Food Rescue supports these donation categories: ${ctx.supportedCategories.join(", ")}.`;
  }

  if (lower.includes("available") || lower.includes("how many") || lower.includes("show me")) {
    const count = ctx.stats.availableDonations;
    const list = (ctx.matchingAvailableDonations || [])
      .map((d) => `• ${d.foodItem} (${d.category}, ${d.quantityKg} kg)`)
      .join("\n");
    return list
      ? `There are currently ${count} available food donation(s) on the platform:\n${list}`
      : `There are currently ${count} available food donation(s) and ${ctx.stats.totalDonations} total donation(s) recorded.`;
  }

  if (lower.includes("reserve") || lower.includes("ngo")) {
    return "NGOs can open the Donations page, browse listings with status 'Available', and click Reserve to claim a donation. Claim-lock protection prevents multiple NGOs from reserving the same listing.";
  }

  if (lower.includes("volunteer") || lower.includes("pickup")) {
    return "Volunteers can open the Tasks page to view assigned pickup runs, attach a verification photo (up to 5 MB), and mark a task as Completed once delivered.";
  }

  if (lower.includes("donate") || lower.includes("donation") || lower.includes("create")) {
    return "To donate surplus food, open the Donations page, enter the Food Item, Category (Cooked Meals, Bakery & Bread, Fresh Produce, or Packaged Dry Goods), Quantity (1–500 kg), and Pickup Address, then submit.";
  }

  return `Hello! I'm RescueAI. Your role is ${user?.role || "Donor"}. Right now there are ${ctx.stats.availableDonations} available donations and ${ctx.stats.completedPickups} completed pickups. Ask me how to publish a donation, estimate servings, coordinate NGO reservations, or manage volunteer pickups.`;
};

export const chatWithRescueAi = async ({ message, conversationId, user }) => {
  const convId =
    typeof conversationId === "string" && conversationId.trim()
      ? conversationId.trim().slice(0, 64)
      : crypto.randomUUID();
  const storeKey = makeStoreKey(user, convId);
  const context = await getControlledPlatformContext(user, message);
  const systemPrompt = buildRescueAiSystemPrompt(user, context);
  const history = getConversationHistory(storeKey);

  const cfg = getAiConfig();
  let reply = "";
  let mode = "fallback";

  if (cfg.apiKey) {
    try {
      const messages = [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: message },
      ];
      const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          messages,
          max_tokens: 450,
          temperature: 0.4,
        }),
        signal: AbortSignal.timeout(cfg.timeoutMs),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content?.trim() || "";
        if (text) {
          reply = text.slice(0, 2000);
          mode = "llm";
        }
      }
    } catch {
      // Fall back cleanly without exposing internal stack or credentials
    }
  }

  if (!reply) {
    reply = buildPolicyFallbackReply(message, user, context);
  }

  appendToHistory(storeKey, "user", message);
  appendToHistory(storeKey, "assistant", reply);

  return { reply, conversationId: convId, mode };
};

export const improveDonationDraft = async ({ foodItem, quantityKg, category }) => {
  const rawQty = Number(quantityKg);
  const qty = Number.isFinite(rawQty) ? Math.min(500, Math.max(1, rawQty)) : 10;
  const lower = String(foodItem || "").toLowerCase();

  let suggestedCategory = DONATION_CATEGORIES.includes(category) ? category : "Cooked Meals";
  if (lower.includes("bread") || lower.includes("loaf") || lower.includes("cake") || lower.includes("pastry")) {
    suggestedCategory = "Bakery & Bread";
  } else if (lower.includes("veg") || lower.includes("fruit") || lower.includes("tomato") || lower.includes("apple") || lower.includes("greens")) {
    suggestedCategory = "Fresh Produce";
  } else if (lower.includes("rice") || lower.includes("curry") || lower.includes("meal") || lower.includes("soup")) {
    suggestedCategory = "Cooked Meals";
  } else if (lower.includes("pasta") || lower.includes("flour") || lower.includes("canned") || lower.includes("dry") || lower.includes("lentil")) {
    suggestedCategory = "Packaged Dry Goods";
  }

  const minServings = Math.max(1, Math.round(qty * 2));
  const maxServings = Math.max(2, Math.round(qty * 3.5));

  const fallback = {
    suggestedCategory,
    estimatedServings: `Approximately ${minServings}–${maxServings} servings (estimate based on portion size)`,
    suggestedDescription: `Freshly available ${foodItem} (${qty} kg) packaged for local distribution. Suitable for collection by an authorized NGO or volunteer.`,
    missingDetails: [
      "Confirm exact pickup street address & contact window",
      "Add preparation / best-before time for safe handling",
    ],
  };

  const cfg = getAiConfig();
  if (!cfg.apiKey) return fallback;

  try {
    const prompt = `Improve this surplus food donation draft and return strict JSON with keys: suggestedCategory (one of: Cooked Meals, Bakery & Bread, Fresh Produce, Packaged Dry Goods), estimatedServings (labeled as an estimate), suggestedDescription (concise, no safety guarantees), missingDetails (array of 2 short strings).
Food item: ${foodItem}, Quantity: ${qty} kg.`;

    const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 250,
        temperature: 0.3,
      }),
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });

    if (res.ok) {
      const data = await res.json();
      const raw = data.choices?.[0]?.message?.content || "";
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          suggestedCategory: DONATION_CATEGORIES.includes(parsed.suggestedCategory)
            ? parsed.suggestedCategory
            : fallback.suggestedCategory,
          estimatedServings:
            typeof parsed.estimatedServings === "string" && parsed.estimatedServings.trim()
              ? parsed.estimatedServings.trim().slice(0, 120)
              : fallback.estimatedServings,
          suggestedDescription:
            typeof parsed.suggestedDescription === "string" && parsed.suggestedDescription.trim()
              ? parsed.suggestedDescription.trim().slice(0, 400)
              : fallback.suggestedDescription,
          missingDetails: Array.isArray(parsed.missingDetails)
            ? parsed.missingDetails
                .filter((x) => typeof x === "string" && x.trim())
                .slice(0, 3)
                .map((x) => x.trim().slice(0, 140))
            : fallback.missingDetails,
        };
      }
    }
  } catch {
    // Use safe deterministic fallback
  }

  return fallback;
};
