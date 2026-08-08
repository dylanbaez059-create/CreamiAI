import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { generateStructuredJson, hasConfiguredAIProvider } from "../_shared/ai-providers.ts";

type ImportRequest = {
  sourceUrl?: string;
  pastedText?: string;
  rightsConfirmed?: boolean;
};

const maxPastedTextLength = 12000;
const maxUrlLength = 2000;
const restrictedHosts = ["youtube.com", "youtu.be", "tiktok.com", "instagram.com", "facebook.com", "x.com", "twitter.com", "reddit.com", "pinterest.com"];
const ingredientSchema = {
  type: "object",
  additionalProperties: false,
  required: ["name", "amount"],
  properties: { name: { type: "string" }, amount: { type: "string" } }
};
const nutritionSchema = {
  type: "object",
  additionalProperties: false,
  required: ["calories", "protein", "carbs", "fat", "sugar", "fiber"],
  properties: {
    calories: { type: "number", minimum: 0, maximum: 2000 },
    protein: { type: "number", minimum: 0, maximum: 200 },
    carbs: { type: "number", minimum: 0, maximum: 400 },
    fat: { type: "number", minimum: 0, maximum: 200 },
    sugar: { type: "number", minimum: 0, maximum: 300 },
    fiber: { type: "number", minimum: 0, maximum: 100 }
  }
};
const importSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "creator", "ingredients", "steps", "nutritionEstimate", "extractionNote"],
  properties: {
    title: { type: "string" },
    creator: { type: "string" },
    ingredients: { type: "array", minItems: 2, maxItems: 30, items: ingredientSchema },
    steps: { type: "array", minItems: 4, maxItems: 20, items: { type: "string" } },
    nutritionEstimate: nutritionSchema,
    extractionNote: { type: "string" }
  }
};

serve(async (request) => {
  const headers = responseHeaders(request);
  if (request.method === "OPTIONS") return new Response("ok", { headers });
  if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!hasConfiguredAIProvider() || !supabaseUrl || !anonKey) return Response.json({ error: "Recipe import service is not configured" }, { status: 500, headers });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ error: "Sign in is required" }, { status: 401, headers });
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return Response.json({ error: "Invalid or expired session" }, { status: 401, headers });

  const parsed = await parseJson<ImportRequest>(request);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400, headers });
  const validation = validateImportRequest(parsed.value);
  if (!validation.valid) return Response.json({ error: "Invalid import request", issues: validation.issues }, { status: 400, headers });
  const body = sanitizeImportRequest(parsed.value);

  const prompt = [
    "You are CreamiAI's recipe import service.",
    "Convert only the user-supplied recipe text into one structured Ninja Creami recipe. Do not claim to read, watch, transcribe, or scrape the linked social page.",
    "Preserve creator attribution. Do not copy commentary that is unrelated to the recipe.",
    "Adapt the process for a standard Ninja Creami pint without exceeding the max fill line.",
    "Steps must explicitly include blending or mixing, freezing level for 24 hours, a named Creami program, re-spin guidance, and Mix-In guidance when applicable.",
    "Nutrition is an estimate and must be physically possible using 4 calories per gram of protein/carbohydrate and 9 per gram of fat.",
    `Source URL for attribution only: ${body.sourceUrl ?? "not supplied"}`,
    `User-supplied recipe text: ${body.pastedText ?? ""}`
  ].join("\n");

  try {
    const { data: imported, provider } = await generateStructuredJson<any>({
      prompt, schema: importSchema, schemaName: "creamiai_recipe_import"
    });
    const resultValidation = validateImportedRecipe(imported);
    if (!resultValidation.valid) {
      console.error(`${provider} imported recipe failed post-validation: ${resultValidation.issue}`);
      return Response.json({ error: "Imported recipe did not pass safety checks" }, { status: 502, headers });
    }
    return Response.json({ ...imported, sourceUrl: body.sourceUrl, generationProvider: provider }, { headers });
  } catch {
    return Response.json({ error: "Recipe import failed safely" }, { status: 502, headers });
  }
});

async function parseJson<T>(request: Request): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  if (Number(request.headers.get("content-length") ?? "0") > 24 * 1024) return { ok: false, error: "Request body is too large" };
  try {
    const value = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) return { ok: false, error: "Request body must be a JSON object" };
    return { ok: true, value: value as T };
  } catch {
    return { ok: false, error: "Request body must be valid JSON" };
  }
}

function validateImportRequest(request: ImportRequest) {
  const issues: string[] = [];
  const sourceUrl = request.sourceUrl?.trim();
  const pastedText = request.pastedText?.trim();
  if (!sourceUrl || !isHttpUrl(sourceUrl) || sourceUrl.length > maxUrlLength) issues.push("A valid sourceUrl is required");
  if (!pastedText || pastedText.length < 20) issues.push("Paste at least 20 characters of recipe text or notes");
  if (pastedText && pastedText.length > maxPastedTextLength) issues.push(`pastedText must be ${maxPastedTextLength} characters or fewer`);
  if (request.rightsConfirmed !== true) issues.push("Permission confirmation is required");
  if (sourceUrl && isRestrictedPlatform(sourceUrl) && !pastedText) issues.push("Social and video links require user-supplied recipe text");
  return { valid: issues.length === 0, issues };
}

function sanitizeImportRequest(request: ImportRequest): ImportRequest {
  return {
    sourceUrl: request.sourceUrl?.trim().slice(0, maxUrlLength),
    pastedText: request.pastedText?.trim().slice(0, maxPastedTextLength),
    rightsConfirmed: request.rightsConfirmed === true
  };
}

function validateImportedRecipe(recipe: any) {
  const nutrition = recipe?.nutritionEstimate;
  if (!nutrition || !Number.isFinite(nutrition.calories) || !Number.isFinite(nutrition.protein)) return { valid: false, issue: "missing nutrition" };
  const macroCalories = nutrition.protein * 4 + nutrition.carbs * 4 + nutrition.fat * 9;
  if (macroCalories > nutrition.calories * 1.15 || macroCalories < nutrition.calories * 0.65) return { valid: false, issue: "implausible macro calories" };
  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length < 2) return { valid: false, issue: "missing ingredients" };
  if (!Array.isArray(recipe.steps) || recipe.steps.length < 4) return { valid: false, issue: "incomplete steps" };
  const steps = recipe.steps.join(" ");
  if (!/freez/i.test(steps) || !/spin|ice cream|sorbet|gelato/i.test(steps) || !/re-?spin|mix-?in|scrape/i.test(steps)) return { valid: false, issue: "incomplete Creami process" };
  return { valid: true };
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isRestrictedPlatform(value: string) {
  try {
    const host = new URL(value).hostname.replace(/^www\./, "");
    return restrictedHosts.some((restricted) => host === restricted || host.endsWith(`.${restricted}`));
  } catch {
    return false;
  }
}

function responseHeaders(request: Request) {
  const allowedOrigin = Deno.env.get("APP_ALLOWED_ORIGIN")?.trim();
  const origin = request.headers.get("origin");
  return {
    ...(allowedOrigin && origin === allowedOrigin ? { "Access-Control-Allow-Origin": allowedOrigin, "Vary": "Origin" } : {}),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };
}
