import type { GeneratedCreamiRecipe, RecipeGenerationRequest } from "@/domain/ai";
import { env, isProductionApp } from "@/config/env";
import { buildFallbackRecipe } from "@/services/ai/fallbackRecipe";
import { withFeasibleTargets } from "@/services/ai/nutritionFeasibility";
import { buildRecipePrompt } from "@/services/ai/prompts";
import { supabase } from "@/services/cloud/supabaseClient";

type AIProvider = "openai-proxy" | "nvidia-proxy" | "ollama" | "fallback";

export type AIResult = {
  provider: AIProvider;
  recipe: GeneratedCreamiRecipe;
};

export async function generateCreamiRecipe(request: RecipeGenerationRequest): Promise<AIResult> {
  const feasibility = withFeasibleTargets(request);
  const safeRequest = feasibility.request;

  if (env.aiProxyUrl) {
    try {
      const recipe = verifyRecipe(await generateViaProxy(safeRequest), safeRequest);
      return { provider: recipe.generationProvider === "nvidia" ? "nvidia-proxy" : "openai-proxy", recipe: attachConstraintNotice(recipe, feasibility.notice) };
    } catch (error) {
      if (isProductionApp()) {
        throw new Error("CreamiAI recipe generation is temporarily unavailable. Please try again soon.");
      }
      console.warn("AI proxy failed; trying Ollama", error);
    }
  }

  if (isProductionApp()) {
    throw new Error("CreamiAI recipe generation requires the production AI proxy.");
  }

  try {
    const recipe = verifyRecipe(await generateViaOllama(safeRequest), safeRequest);
    return { provider: "ollama", recipe: attachConstraintNotice(recipe, feasibility.notice) };
  } catch (error) {
    console.warn("Ollama unavailable; using deterministic fallback", error);
    return {
      provider: "fallback",
      recipe: attachConstraintNotice(verifyRecipe(buildFallbackRecipe(safeRequest), safeRequest), feasibility.notice)
    };
  }
}

function attachConstraintNotice(recipe: GeneratedCreamiRecipe, notice?: string): GeneratedCreamiRecipe {
  return notice ? { ...recipe, constraintNotice: notice } : recipe;
}

function verifyRecipe(value: unknown, request: RecipeGenerationRequest): GeneratedCreamiRecipe {
  if (!value || typeof value !== "object") {
    throw new Error("AI response was not a recipe");
  }

  const recipe = value as GeneratedCreamiRecipe;
  const requiredText = [recipe.title, recipe.tasteEstimate, recipe.freezeInstructions, recipe.spinInstructions, recipe.respinRecommendation];
  const nutrition = recipe.nutrition;
  const hasValidIngredients = Array.isArray(recipe.ingredients) && recipe.ingredients.length >= 2 && recipe.ingredients.every(isIngredient);
  const hasValidSteps = Array.isArray(recipe.steps) && recipe.steps.length >= 4 && recipe.steps.every((step) => typeof step === "string" && step.trim().length >= 8);
  const hasRequiredArrays = hasValidIngredients && hasValidSteps && Array.isArray(recipe.substitutions) && recipe.substitutions.every((item) => typeof item === "string") && Array.isArray(recipe.shoppingList) && recipe.shoppingList.every(isIngredient);
  const hasNutrition = nutrition && [nutrition.calories, nutrition.protein, nutrition.carbs, nutrition.fat, nutrition.sugar, nutrition.fiber].every(Number.isFinite);
  const processText = `${recipe.freezeInstructions ?? ""} ${recipe.spinInstructions ?? ""} ${recipe.respinRecommendation ?? ""} ${(recipe.steps ?? []).join(" ")}`;
  const hasCreamiProcess = /freez/i.test(recipe.freezeInstructions ?? "") && /(lite ice cream|ice cream|sorbet|gelato|frozen yogurt|smoothie bowl|re-?spin|mix-?in)/i.test(recipe.spinInstructions ?? "") && /re-?spin/i.test(recipe.respinRecommendation ?? "") && /max(?:imum)? fill|fill line/i.test(processText);
  const hasValidScores = [recipe.creaminessScore, recipe.sweetnessScore].every((score) => Number.isFinite(score) && score >= 0 && score <= 100);
  const hasValidDifficulty = ["Easy", "Medium", "Advanced"].includes(recipe.difficulty);

  if (requiredText.some((item) => typeof item !== "string" || !item.trim()) || !hasRequiredArrays || !hasNutrition || !hasCreamiProcess || !hasValidScores || !hasValidDifficulty) {
    throw new Error("AI response did not include a complete Ninja Creami recipe");
  }

  const macroCalories = nutrition.protein * 4 + nutrition.carbs * 4 + nutrition.fat * 9;
  if (macroCalories > nutrition.calories * 1.15 || macroCalories < nutrition.calories * 0.65) {
    throw new Error("AI response contained implausible nutrition math");
  }

  if (request.maxCalories && nutrition.calories > request.maxCalories) {
    throw new Error("AI response exceeded the calorie limit");
  }

  if (request.targetProtein && nutrition.protein < request.targetProtein * 0.9) {
    throw new Error("AI response missed the corrected protein target");
  }

  return {
    ...recipe,
    verification: {
      status: "checked",
      nutritionBasis: "estimate",
      checkedAt: new Date().toISOString(),
      checks: [
        "Required recipe fields present",
        "Protein, carbohydrate, and fat calorie math is plausible",
        ...(request.maxCalories ? ["Calorie maximum respected"] : []),
        ...(request.targetProtein ? ["Corrected protein target reached within 10%"] : []),
        "Freeze, spin, and re-spin guidance present",
        "Max-fill safety guidance present",
        "At least four step-by-step instructions present"
      ]
    }
  };
}

function isIngredient(value: unknown): value is GeneratedCreamiRecipe["ingredients"][number] {
  if (!value || typeof value !== "object") return false;
  const ingredient = value as { name?: unknown; amount?: unknown };
  return typeof ingredient.name === "string" && ingredient.name.trim().length > 0 && typeof ingredient.amount === "string" && ingredient.amount.trim().length > 0;
}

async function generateViaProxy(request: RecipeGenerationRequest): Promise<GeneratedCreamiRecipe> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      headers.Authorization = `Bearer ${data.session.access_token}`;
      headers.apikey = env.supabaseAnonKey;
    }
  }
  if (isProductionApp() && !headers.Authorization) {
    throw new Error("Sign in is required to generate Premium recipes.");
  }

  const response = await fetchWithTimeout(env.aiProxyUrl, {
    method: "POST",
    headers,
    body: JSON.stringify(request)
  }, 70_000);

  if (!response.ok) {
    throw new Error(`AI proxy returned ${response.status}`);
  }

  return (await response.json()) as GeneratedCreamiRecipe;
}

async function generateViaOllama(request: RecipeGenerationRequest): Promise<GeneratedCreamiRecipe> {
  const response = await fetchWithTimeout(`${env.ollamaBaseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.ollamaModel,
      prompt: buildRecipePrompt(request),
      stream: false,
      format: "json"
    })
  }, 5_000);

  if (!response.ok) {
    throw new Error(`Ollama returned ${response.status}`);
  }

  const payload = (await response.json()) as { response?: string };
  if (!payload.response) {
    throw new Error("Ollama response was empty");
  }

  return JSON.parse(payload.response) as GeneratedCreamiRecipe;
}

async function fetchWithTimeout(url: string, init: Parameters<typeof fetch>[1], timeoutMs: number) {
  const controller = new globalThis.AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}
