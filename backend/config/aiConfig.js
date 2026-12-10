export const getAiConfig = () => ({
  provider: (process.env.AI_PROVIDER || "").trim().toLowerCase(),
  apiKey: (process.env.AI_API_KEY || "").trim(),
  model: (process.env.AI_MODEL || "gpt-4o-mini").trim(),
  baseUrl: (process.env.AI_BASE_URL || "https://api.openai.com/v1").trim().replace(/\/+$/, ""),
  timeoutMs: 15000,
});
