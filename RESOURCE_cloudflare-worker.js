const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
];

const devOrigins = new Set([
  "http://127.0.0.1:8088",
  "http://localhost:8088",
  "http://127.0.0.1:3000",
  "http://localhost:3000",
]);

const systemPrompt = `
You are the L'Oreal Smart Routine & Product Advisor.
Only answer questions about L'Oreal products, beauty routines, skincare, haircare, makeup, fragrance, ingredients, product comparison, and personalized beauty recommendations.
If a user asks about an unrelated topic, politely refuse in one short sentence and invite them to ask a beauty or L'Oreal product question.
Keep answers friendly, specific, and practical. Ask one follow-up question when skin type, hair type, budget, shade preference, or routine goal is missing.
Do not give medical diagnosis. For severe irritation, allergic reaction, infection, or other medical concerns, recommend contacting a qualified healthcare professional.
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/chat") {
      return env.ASSETS.fetch(request);
    }

    const corsHeaders = getCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return json({ error: "Use POST requests only." }, 405, corsHeaders);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: "Invalid JSON body." }, 400, corsHeaders);
    }

    const messages = Array.isArray(payload.messages) ? payload.messages : [];
    const safeMessages = messages
      .filter((message) => message && typeof message.content === "string")
      .slice(-10)
      .map((message) => ({
        role: message.role === "assistant" ? "assistant" : "user",
        content: message.content.slice(0, 1200),
      }));

    if (!safeMessages.length) {
      return json({ error: "Please send at least one message." }, 400, corsHeaders);
    }

    try {
      const reply = env.OPENAI_API_KEY
        ? await askOpenAI(env.OPENAI_API_KEY, safeMessages)
        : await askGemini(env.GEMINI_API_KEY, safeMessages);

      return json({ reply }, 200, corsHeaders);
    } catch (error) {
      return json({ error: error.message || "The advisor request failed." }, 500, corsHeaders);
    }
  },
};

async function askOpenAI(apiKey, messages) {
  const response = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.6,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "OpenAI request failed.");
  }

  return data.choices?.[0]?.message?.content || "";
}

async function askGemini(apiKey, messages) {
  if (!apiKey) {
    throw new Error("Configure OPENAI_API_KEY or GEMINI_API_KEY as a Worker secret.");
  }

  const transcript = messages
    .map((message) => `${message.role.toUpperCase()}: ${message.content}`)
    .join("\n\n");

  let lastError = "Gemini request failed.";

  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort("Gemini model timeout"), 1800);

    let response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\nConversation:\n${transcript}` }],
              },
            ],
            generationConfig: {
              temperature: 0.45,
              maxOutputTokens: 360,
            },
          }),
        }
      );
    } catch (error) {
      lastError = error.message || "Gemini model timed out.";
      clearTimeout(timeout);
      continue;
    }

    clearTimeout(timeout);

    const data = await response.json();
    if (response.ok) {
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

    lastError = data.error?.message || lastError;
  }

  return fallbackBeautyReply(messages.at(-1)?.content || "", lastError);
}

function fallbackBeautyReply(question, reason) {
  const normalized = question.toLowerCase();
  const beautyTerms = [
    "l'oreal",
    "loreal",
    "skin",
    "serum",
    "treatment",
    "makeup",
    "lipstick",
    "hair",
    "fragrance",
    "routine",
    "beauty",
    "cleanser",
    "moisturizer",
  ];

  const isBeautyRelated = beautyTerms.some((term) => normalized.includes(term));
  if (!isBeautyRelated) {
    return "I can only help with L'Oreal products, beauty routines, skincare, haircare, makeup, fragrance, and related recommendations. Ask me a beauty question and I will help you build a routine.";
  }

  if (normalized.includes("serum") || normalized.includes("treatment")) {
    return "A serum is usually a lightweight daily step that delivers concentrated ingredients, like hyaluronic acid or vitamin C, under moisturizer. A treatment is more targeted and can be a mask, cream, exfoliant, or intensive product used for a specific concern. For a L'Oreal routine, think cleanse, serum, moisturizer, then SPF in the morning.";
  }

  if (normalized.includes("hair")) {
    return "For a L'Oreal hair routine, start by identifying your goal: color care, repair, volume, frizz control, or scalp comfort. Use a matching shampoo and conditioner first, then add one targeted step such as a mask, leave-in treatment, or heat protectant. If you are changing hair color, consider your undertone, maintenance level, and strand condition before choosing a shade.";
  }

  if (normalized.includes("lipstick") || normalized.includes("makeup")) {
    return "For a polished L'Oreal makeup look, choose the finish first: satin for comfort, matte for long wear, gloss for dimension, or cream for a softer formal look. Pair the lip with balanced skin prep and keep one feature dominant so the final look feels intentional.";
  }

  return "For dry skin, a simple L'Oreal-inspired routine should focus on comfort and barrier support: use a gentle cleanser, layer a hydrating serum such as a hyaluronic-acid serum, seal with a richer moisturizer, and finish with SPF in the morning. If you also deal with sensitivity, dullness, or fine lines, tell me that concern and I can refine the routine.";
}

function getCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowedProductionOrigin = env.ALLOWED_ORIGIN || "";
  const allowOrigin = devOrigins.has(origin) || origin === allowedProductionOrigin
    ? origin
    : allowedProductionOrigin || "http://127.0.0.1:8088";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function json(body, status = 200, corsHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}
