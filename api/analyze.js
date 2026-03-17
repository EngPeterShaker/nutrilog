import { authenticateRequest, checkRateLimit } from "./_lib/auth.js";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const DAILY_LIMIT = parseInt(process.env.DAILY_ANALYSIS_LIMIT || "15", 10);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB base64

const SYSTEM_PROMPT = `You are a precise nutritionist AI. Analyze the described or shown food and estimate its nutritional content. Return ONLY valid JSON (no markdown fences, no explanation outside JSON) with this structure:
{
  "food_name": "descriptive name of the food",
  "portion_g": estimated_total_weight_in_grams,
  "calories": number,
  "protein_g": number,
  "total_fat_g": number,
  "saturated_fat_g": number,
  "mufa_g": number,
  "pufa_g": number,
  "trans_fat_g": number,
  "omega3_g": number,
  "omega6_g": number,
  "total_carbs_g": number,
  "fiber_g": number,
  "sugar_g": number,
  "sodium_mg": number,
  "confidence": "low" or "medium" or "high",
  "notes": "2-3 sentences: portion estimation method, key assumptions, biggest sources of uncertainty"
}
Rules:
- If shown an image, estimate visible portion size carefully. State your size estimate in notes.
- For fat subtypes, use USDA FoodData Central reference values for the identified food. If unsure, note that.
- Round all values to 1 decimal place.
- Be conservative rather than optimistic with portions.
- confidence should be "high" only if the food is clearly identifiable AND portion is well-estimated.`;

/** Validate and sanitize the parsed AI response */
function validateAnalysis(data) {
  const numFields = [
    "portion_g","calories","protein_g","total_fat_g","saturated_fat_g",
    "mufa_g","pufa_g","trans_fat_g","omega3_g","omega6_g",
    "total_carbs_g","fiber_g","sugar_g","sodium_mg",
  ];

  const sanitized = {
    food_name: typeof data.food_name === "string" ? data.food_name.slice(0, 200) : "Unknown food",
    confidence: ["low","medium","high"].includes(data.confidence) ? data.confidence : "low",
    notes: typeof data.notes === "string" ? data.notes.slice(0, 1000) : "",
  };

  for (const key of numFields) {
    const val = parseFloat(data[key]);
    if (isNaN(val) || val < 0) {
      sanitized[key] = 0;
    } else if (key === "sodium_mg" && val > 50000) {
      sanitized[key] = 50000;
    } else if (key === "calories" && val > 10000) {
      sanitized[key] = 10000;
    } else if (val > 5000) {
      sanitized[key] = 5000;
    } else {
      sanitized[key] = Math.round(val * 10) / 10;
    }
  }

  return sanitized;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // ─── Auth ───
  const { user, error: authErr } = await authenticateRequest(req.headers.authorization);
  if (authErr) return res.status(401).json({ error: authErr });

  // ─── Rate Limiting ───
  const { allowed, remaining, limit } = await checkRateLimit(user.id, DAILY_LIMIT);
  res.setHeader("X-RateLimit-Limit", limit);
  res.setHeader("X-RateLimit-Remaining", remaining);

  if (!allowed) {
    return res.status(429).json({
      error: `Daily limit reached (${limit} analyses/day). Try again tomorrow.`,
      remaining: 0,
      limit,
    });
  }

  // ─── Input Validation ───
  const { text, image_base64, image_type } = req.body;

  if (!text && !image_base64) {
    return res.status(400).json({ error: "Provide food description or image." });
  }

  if (text && text.length > 2000) {
    return res.status(400).json({ error: "Description too long (max 2000 chars)." });
  }

  if (image_base64 && image_base64.length > MAX_IMAGE_SIZE) {
    return res.status(400).json({ error: "Image too large. Max 5MB." });
  }

  if (image_type && !["image/jpeg","image/png","image/gif","image/webp"].includes(image_type)) {
    return res.status(400).json({ error: "Unsupported image format." });
  }

  // ─── Build Request ───
  const content = [];
  if (image_base64) {
    content.push({
      type: "image",
      source: {
        type: "base64",
        media_type: image_type || "image/jpeg",
        data: image_base64,
      },
    });
  }
  content.push({
    type: "text",
    text: text || "Analyze this food image and estimate its complete nutritional content including fat subtypes.",
  });

  // ─── Call Anthropic ───
  try {
    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content }],
      }),
    });

    if (!anthropicRes.ok) {
      const errBody = await anthropicRes.text();
      console.error("Anthropic API error:", anthropicRes.status, errBody);

      if (anthropicRes.status === 429) {
        return res.status(502).json({ error: "AI service is busy. Please try again in a moment." });
      }
      return res.status(502).json({ error: "AI analysis failed. Try again." });
    }

    const data = await anthropicRes.json();
    const responseText = data.content?.map((i) => i.text || "").join("") || "";
    const cleaned = responseText.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("Failed to parse AI response:", cleaned.slice(0, 500));
      return res.status(502).json({
        error: "AI returned invalid data. Try describing the food more specifically.",
      });
    }

    const validated = validateAnalysis(parsed);
    return res.status(200).json({ ...validated, remaining });

  } catch (err) {
    console.error("Analysis error:", err);
    return res.status(500).json({ error: "Internal error during analysis." });
  }
}
