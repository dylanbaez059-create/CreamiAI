import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { generateStructuredJson, hasConfiguredAIProvider } from "../_shared/ai-providers.ts";

type Ingredient = { name: string; amount: string; owned?: boolean };
type RecipeGenerationRequest = {
  prompt: string;
  goal: string;
  targetProtein?: number;
  maxCalories?: number;
  availableIngredients: Ingredient[];
};

const maxPromptLength = 1200;
const maxIngredients = 40;
const minimumTextureCalories = 80;

const ingredientSchema = {
  type: "object",
  additionalProperties: false,
  required: ["name", "amount"],
  properties: {
    name: { type: "string" },
    amount: { type: "string" }
  }
};

const recipeSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "ingredients", "nutrition", "tasteEstimate", "creaminessScore", "sweetnessScore", "difficulty", "freezeInstructions", "spinInstructions", "respinRecommendation", "substitutions", "shoppingList", "steps"],
  properties: {
    title: { type: "string" },
    ingredients: { type: "array", minItems: 2, maxItems: 20, items: ingredientSchema },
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
    shoppingList: { type: "array", maxItems: 20, items: ingredientSchema },
    steps: { type: "array", minItems: 4, maxItems: 14, items: { type: "string" } }
  }
};

serve(async (request) => {
  const headers = responseHeaders(request);
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers });
  }
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!hasConfiguredAIProvider() || !supabaseUrl || !anonKey) {
    return Response.json({ error: "Recipe generation service is not configured" }, { status: 500, headers });
  }

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return Response.json({ error: "Sign in is required" }, { status: 401, headers });
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) {
    return Response.json({ error: "Invalid or expired session" }, { status: 401, headers });
  }

  const { data: profile, error: profileError } = await userClient
    .from("profiles")
    .select("premium, premium_expires_at")
    .eq("id", userData.user.id)
    .maybeSingle();
  const premiumActive = Boolean(profile?.premium) && (!profile?.premium_expires_at || new Date(profile.premium_expires_at).getTime() > Date.now());
  if (profileError || !premiumActive) {
    return Response.json({ error: "Premium is required", code: "premium_required" }, { status: 403, headers });
  }

  const parsed = await parseJson<RecipeGenerationRequest>(request);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400, headers });
  }
  const validation = validateGenerationRequest(parsed.value);
  if (!validation.valid) {
    return Response.json({ error: "Invalid recipe request", issues: validation.issues }, { status: 400, headers });
  }

  const resolved = resolveNutritionTargets(sanitizeGenerationRequest(parsed.value));
  try {
    const { data: recipe, provider } = await generateStructuredJson<any>({
      prompt: buildPrompt(resolved.request), schema: recipeSchema, schemaName: "creamiai_recipe"
    });
    const resultValidation = validateGeneratedRecipe(recipe, resolved.request);
    if (!resultValidation.valid) {
      console.error(`${provider} recipe failed post-validation: ${resultValidation.issue}`);
      return Response.json({ error: "Generated recipe did not pass safety checks" }, { status: 502, headers });
    }

    return Response.json({ ...recipe, generationProvider: provider, ...(resolved.notice ? { constraintNotice: resolved.notice } : {}) }, { headers });
  } catch {
    return Response.json({ error: "Recipe generation failed safely" }, { status: 502, headers });
  }
});

async function parseJson<T>(request: Request): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 32 * 1024) {
    return { ok: false, error: "Request body is too large" };
  }
  try {
    const value = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { ok: false, error: "Request body must be a JSON object" };
    }
    return { ok: true, value: value as T };
  } catch {
    return { ok: false, error: "Request body must be valid JSON" };
  }
}

function validateGenerationRequest(request: RecipeGenerationRequest) {
  const issues: string[] = [];
  if (!request.prompt || typeof request.prompt !== "string" || request.prompt.trim().length < 3) issues.push("prompt is required");
  if (request.prompt?.length > maxPromptLength) issues.push(`prompt must be ${maxPromptLength} characters or fewer`);
  if (!request.goal || typeof request.goal !== "string") issues.push("goal is required");
  if (!Array.isArray(request.availableIngredients)) issues.push("availableIngredients must be an array");
  else if (request.availableIngredients.length > maxIngredients) issues.push(`availableIngredients must include ${maxIngredients} items or fewer`);
  if (request.targetProtein !== undefined && (!Number.isFinite(request.targetProtein) || request.targetProtein < 0 || request.targetProtein > 150)) issues.push("targetProtein is outside the supported range");
  if (request.maxCalories !== undefined && (!Number.isFinite(request.maxCalories) || request.maxCalories < 100 || request.maxCalories > 1200)) issues.push("maxCalories is outside the supported range");
  return { valid: issues.length === 0, issues };
}

function sanitizeGenerationRequest(request: RecipeGenerationRequest): RecipeGenerationRequest {
  return {
    prompt: request.prompt.trim().slice(0, maxPromptLength),
    goal: request.goal.trim().slice(0, 80),
    targetProtein: request.targetProtein,
    maxCalories: request.maxCalories,
    availableIngredients: request.availableIngredients.slice(0, maxIngredients).map((ingredient) => ({
      name: String(ingredient.name ?? "").trim().slice(0, 80),
      amount: String(ingredient.amount ?? "").trim().slice(0, 40),
      owned: ingredient.owned
    })).filter((ingredient) => ingredient.name && ingredient.amount)
  };
}

function resolveNutritionTargets(request: RecipeGenerationRequest) {
  const proteinMatch = request.prompt.match(/(?:at\s+least\s+|with\s+|want\s+)?(\d{1,3})\s*(?:g|grams?)\s+(?:of\s+)?protein/i);
  const calorieMatch = request.prompt.match(/(?:under|only|max(?:imum)?|at\s+most|less\s+than)\s+(\d{2,4})\s*(?:calories|cal|kcal)?/i) ?? request.prompt.match(/(\d{2,4})\s*(?:calories|cal|kcal)/i);
  const protein = proteinMatch ? Number(proteinMatch[1]) : request.targetProtein;
  const calories = calorieMatch ? Number(calorieMatch[1]) : request.maxCalories;
  if (!protein || !calories || protein * 4 <= calories - minimumTextureCalories) {
    return { request: { ...request, targetProtein: protein, maxCalories: calories } };
  }
  const adjustedProtein = Math.max(10, Math.floor((calories - minimumTextureCalories) / 4 / 5) * 5);
  return {
    request: { ...request, targetProtein: adjustedProtein, maxCalories: calories },
    notice: `${protein}g of protein alone is ${protein * 4} calories, before the liquid and stabilizers a Ninja Creami needs. This recipe targets about ${adjustedProtein}g protein while staying under ${calories} calories.`
  };
}

function buildPrompt(request: RecipeGenerationRequest) {
  const owned = request.availableIngredients.filter((ingredient) => ingredient.owned !== false).map((ingredient) => `${ingredient.amount} ${ingredient.name}`).join(", ");
  return [
    "You are CreamiAI, an expert Ninja Creami recipe developer and nutrition assistant.",
    "Create exactly one food-safe recipe for a standard Ninja Creami pint without exceeding the max fill line.",
    "The step-by-step instructions must cover blending, freezing level for 24 hours, a named Ninja Creami spin program, texture evaluation, re-spin guidance, and Mix-In guidance when applicable.",
    "Nutrition must be physically possible: protein and carbohydrates contribute 4 calories per gram and fat contributes 9 calories per gram.",
    `User goal: ${request.goal}.`,
    request.targetProtein ? `Corrected protein target: about ${request.targetProtein}g.` : "",
    request.maxCalories ? `Hard maximum calories: ${request.maxCalories}. Do not exceed it.` : "",
    `Available owned ingredients: ${owned || "unknown"}.`,
    `Flavor request: ${request.prompt}`,
    "The corrected nutrition lines override conflicting numbers in the flavor request. Put unavailable ingredients in shoppingList."
  ].filter(Boolean).join("\n");
}

function validateGeneratedRecipe(recipe: any, request: RecipeGenerationRequest) {
  const nutrition = recipe?.nutrition;
  if (!nutrition || [nutrition.calories, nutrition.protein, nutrition.carbs, nutrition.fat, nutrition.sugar, nutrition.fiber].some((value) => !Number.isFinite(value) || value < 0)) return { valid: false, issue: "missing or invalid nutrition" };
  const macroCalories = nutrition.protein * 4 + nutrition.carbs * 4 + nutrition.fat * 9;
  if (macroCalories > nutrition.calories * 1.15 || macroCalories < nutrition.calories * 0.65) return { valid: false, issue: "implausible macro calories" };
  if (request.maxCalories && nutrition.calories > request.maxCalories) return { valid: false, issue: "calorie limit exceeded" };
  if (request.targetProtein && nutrition.protein < request.targetProtein * 0.9) return { valid: false, issue: "protein target missed" };
  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length < 2 || recipe.ingredients.some((item: any) => typeof item?.name !== "string" || !item.name.trim() || typeof item?.amount !== "string" || !item.amount.trim())) return { valid: false, issue: "invalid ingredients" };
  if (!Array.isArray(recipe.steps) || recipe.steps.length < 4 || recipe.steps.some((step: any) => typeof step !== "string" || step.trim().length < 8)) return { valid: false, issue: "incomplete steps" };
  if (![recipe.creaminessScore, recipe.sweetnessScore].every((score) => Number.isFinite(score) && score >= 0 && score <= 100)) return { valid: false, issue: "invalid texture scores" };
  const processText = `${recipe.freezeInstructions ?? ""} ${recipe.spinInstructions ?? ""} ${recipe.respinRecommendation ?? ""} ${(recipe.steps ?? []).join(" ")}`;
  if (!/freez/i.test(recipe.freezeInstructions ?? "") || !/(lite ice cream|ice cream|sorbet|gelato|frozen yogurt|smoothie bowl|re-?spin|mix-?in)/i.test(recipe.spinInstructions ?? "") || !/re-?spin/i.test(recipe.respinRecommendation ?? "") || !/max(?:imum)? fill|fill line/i.test(processText)) return { valid: false, issue: "incomplete Creami process" };
  return { valid: true };
}

function responseHeaders(request: Request) {
  const allowedOrigin = Deno.env.get("APP_ALLOWED_ORIGIN")?.trim();
  const requestOrigin = request.headers.get("origin");
  return {
    ...(allowedOrigin && requestOrigin === allowedOrigin ? { "Access-Control-Allow-Origin": allowedOrigin, "Vary": "Origin" } : {}),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };
}
