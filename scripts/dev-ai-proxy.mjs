/* global fetch, Buffer */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const PORT = Number(process.env.CREAMIAI_PROXY_PORT ?? 8787);
const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT = 10;
const WINDOW_MS = 60_000;
const allowedOrigins = new Set([
  "http://localhost:4174",
  "http://127.0.0.1:4174",
  "http://localhost:8081",
  "http://127.0.0.1:8081"
]);
const buckets = new Map();

await loadLocalEnv();
if (!process.env.OPENAI_API_KEY && !process.env.NVIDIA_API_KEY) {
  throw new Error("Configure OPENAI_API_KEY or NVIDIA_API_KEY in .env.local");
}

const recipeSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "ingredients", "nutrition", "tasteEstimate", "creaminessScore", "sweetnessScore", "difficulty", "freezeInstructions", "spinInstructions", "respinRecommendation", "substitutions", "shoppingList", "steps"],
  properties: {
    title: { type: "string" },
    ingredients: { type: "array", minItems: 2, maxItems: 20, items: ingredientSchema() },
    nutrition: {
      type: "object",
      additionalProperties: false,
      required: ["calories", "protein", "carbs", "fat", "sugar", "fiber"],
      properties: {
        calories: { type: "number", minimum: 0, maximum: 1200 },
        protein: { type: "number", minimum: 0, maximum: 150 },
        carbs: { type: "number", minimum: 0, maximum: 250 },
        fat: { type: "number", minimum: 0, maximum: 100 },
        sugar: { type: "number", minimum: 0, maximum: 200 },
        fiber: { type: "number", minimum: 0, maximum: 100 }
      }
    },
    tasteEstimate: { type: "string" },
    creaminessScore: { type: "number", minimum: 0, maximum: 100 },
    sweetnessScore: { type: "number", minimum: 0, maximum: 100 },
    difficulty: { type: "string", enum: ["Easy", "Medium", "Advanced"] },
    freezeInstructions: { type: "string" },
    spinInstructions: { type: "string" },
    respinRecommendation: { type: "string" },
    substitutions: { type: "array", maxItems: 8, items: { type: "string" } },
    shoppingList: { type: "array", maxItems: 20, items: ingredientSchema() },
    steps: { type: "array", minItems: 4, maxItems: 14, items: { type: "string" } }
  }
};

createServer(async (request, response) => {
  const origin = request.headers.origin;
  setSecurityHeaders(response, origin);

  if (request.method === "OPTIONS") {
    response.writeHead(origin && allowedOrigins.has(origin) ? 204 : 403).end();
    return;
  }

  if (request.method !== "POST" || request.url !== "/ai-recipe") {
    json(response, 404, { error: "Not found" });
    return;
  }

  if (!origin || !allowedOrigins.has(origin)) {
    json(response, 403, { error: "Origin not allowed" });
    return;
  }

  const client = request.socket.remoteAddress ?? "unknown";
  if (!consumeRateLimit(client)) {
    json(response, 429, { error: "Too many requests. Try again in one minute." });
    return;
  }

  try {
    const body = await readJsonBody(request);
    const safe = sanitizeRequest(body);
    const { recipe, provider } = await generateRecipe(buildPrompt(safe));
    json(response, 200, { ...recipe, generationProvider: provider });
  } catch (error) {
    console.error(error instanceof Error ? error.message : "AI proxy request failed");
    json(response, error?.statusCode ?? 400, { error: error instanceof Error ? error.message : "Invalid request" });
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`CreamiAI local AI proxy listening on http://127.0.0.1:${PORT}`);
});

function ingredientSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["name", "amount"],
    properties: {
      name: { type: "string" },
      amount: { type: "string" }
    }
  };
}

async function loadLocalEnv() {
  const contents = await readFile(resolve(process.cwd(), ".env.local"), "utf8");
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  }
}

function sanitizeRequest(value) {
  if (!value || typeof value !== "object") {
    throw new Error("Request body must be an object");
  }
  const prompt = String(value.prompt ?? "").trim();
  if (prompt.length < 3 || prompt.length > 1200) {
    throw new Error("Prompt must be between 3 and 1200 characters");
  }
  const targetProtein = optionalNumber(value.targetProtein, 0, 150);
  const maxCalories = optionalNumber(value.maxCalories, 100, 1200);
  return {
    prompt,
    goal: String(value.goal ?? "Maintenance").slice(0, 80),
    targetProtein,
    maxCalories,
    availableIngredients: Array.isArray(value.availableIngredients) ? value.availableIngredients.slice(0, 40).map((item) => ({
      name: String(item?.name ?? "").trim().slice(0, 80),
      amount: String(item?.amount ?? "").trim().slice(0, 40),
      owned: item?.owned !== false
    })).filter((item) => item.name && item.amount) : []
  };
}

function optionalNumber(value, min, max) {
  if (value === undefined || value === null) return undefined;
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < min || numeric > max) {
    throw new Error("Nutrition target is outside the supported range");
  }
  return numeric;
}

function buildPrompt(request) {
  const owned = request.availableIngredients.filter((item) => item.owned).map((item) => `${item.amount} ${item.name}`).join(", ");
  return [
    "You are CreamiAI, an expert Ninja Creami recipe developer and nutrition assistant.",
    "Create exactly one recipe for a standard Ninja Creami pint. Use only food-safe, edible quantities and never exceed the max fill line.",
    "The steps must explicitly cover blending, freezing the pint level for 24 hours, selecting a named Ninja Creami program, evaluating texture, re-spinning if crumbly, and using Mix-In for chunky additions.",
    "Nutrition is an estimate but must be physically possible: protein and carbohydrates contribute 4 calories per gram and fat contributes 9 calories per gram.",
    `Goal: ${request.goal}.`,
    request.targetProtein ? `Corrected protein target: about ${request.targetProtein}g.` : "",
    request.maxCalories ? `Hard maximum calories: ${request.maxCalories}. Do not exceed it.` : "",
    `Available owned ingredients: ${owned || "No inventory supplied; create a practical shopping list."}.`,
    `Flavor request: ${request.prompt}`,
    "Corrected target lines override conflicting numbers in the flavor request. Ingredients not available must appear in shoppingList."
  ].filter(Boolean).join("\n");
}

async function generateRecipe(prompt) {
  const preference = String(process.env.AI_PROVIDER ?? "auto").toLowerCase();
  const available = {
    nvidia: Boolean(process.env.NVIDIA_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY)
  };
  const providers = preference === "nvidia" ? ["nvidia"] : preference === "openai" ? ["openai"] : ["nvidia", "openai"];
  for (const provider of providers.filter((name) => available[name])) {
    try {
      return { recipe: provider === "nvidia" ? await generateWithNvidia(prompt) : await generateWithOpenAI(prompt), provider };
    } catch (error) {
      console.error(`${provider} request failed: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }
  throw new Error("Recipe generation is temporarily unavailable.");
}

async function generateWithOpenAI(prompt) {
  const upstream = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
      store: false,
      max_output_tokens: 2500,
      input: prompt,
      text: { format: { type: "json_schema", name: "creamiai_recipe", strict: true, schema: recipeSchema } }
    })
  });
  if (!upstream.ok) throw new Error(`upstream status ${upstream.status}`);
  const payload = await upstream.json();
  return parseProviderJson(payload.output_text ?? payload.output?.flatMap((item) => item.content ?? []).map((part) => part.text).filter(Boolean).join("\n"));
}

async function generateWithNvidia(prompt) {
  const upstream = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.NVIDIA_MODEL ?? "meta/llama-3.3-70b-instruct",
      messages: [
        { role: "system", content: `Return only one JSON object matching this JSON Schema. No markdown or commentary.\n${JSON.stringify(recipeSchema)}` },
        { role: "user", content: prompt }
      ],
      temperature: 0.15,
      top_p: 0.7,
      max_tokens: 2500,
      stream: false
    })
  });
  if (!upstream.ok) throw new Error(`upstream status ${upstream.status}`);
  const payload = await upstream.json();
  return parseProviderJson(payload.choices?.[0]?.message?.content);
}

function parseProviderJson(value) {
  if (typeof value !== "string" || !value.trim()) throw new Error("provider returned no text");
  const trimmed = value.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("provider did not return a JSON object");
  return JSON.parse(trimmed.slice(start, end + 1));
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error("Request is too large");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Error("Request body must be valid JSON");
  }
}

function consumeRateLimit(client) {
  const now = Date.now();
  const bucket = buckets.get(client);
  if (!bucket || now - bucket.startedAt >= WINDOW_MS) {
    buckets.set(client, { startedAt: now, count: 1 });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= RATE_LIMIT;
}

function setSecurityHeaders(response, origin) {
  if (origin && allowedOrigins.has(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
  }
  response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  response.setHeader("Content-Security-Policy", "default-src 'none'");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Cache-Control", "no-store");
}

function json(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}
