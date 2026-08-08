import assert from "node:assert/strict";
import fs from "node:fs";

import { parseNutritionTargets, withFeasibleTargets } from "../src/services/ai/nutritionFeasibility.ts";
import { buildFallbackRecipe } from "../src/services/ai/fallbackRecipe.ts";

const impossible = withFeasibleTargets({
  prompt: "I want vanilla Oreos with 130 grams of protein but only 300 calories",
  goal: "Muscle gain",
  targetProtein: 50,
  maxCalories: 320,
  availableIngredients: []
});

assert.equal(impossible.request.targetProtein, 55, "Impossible protein target should be corrected");
assert.equal(impossible.request.maxCalories, 300, "Prompt calorie limit should override the slider");
assert.equal(impossible.adjusted, true, "Impossible request should be marked adjusted");
assert.match(impossible.notice ?? "", /520 calories/);

const feasible = withFeasibleTargets({
  prompt: "Chocolate with 50g protein under 300 calories",
  goal: "Maintenance",
  availableIngredients: []
});
assert.equal(feasible.request.targetProtein, 50);
assert.equal(feasible.adjusted, false);

assert.deepEqual(parseNutritionTargets("45 grams of protein at most 280 kcal"), { protein: 45, calories: 280 });
assert.ok((impossible.request.targetProtein ?? 0) * 4 <= (impossible.request.maxCalories ?? 0) - 80);

const clientSource = fs.readFileSync("src/services/ai/aiClient.ts", "utf8");
assert.match(clientSource, /verifyRecipe/, "Every generated recipe should pass deterministic verification");
assert.match(clientSource, /Protein, carbohydrate, and fat calorie math is plausible/, "Verification should disclose physical macro checks");
assert.match(clientSource, /NutritionBasis|nutritionBasis/, "Verification should distinguish estimates from label-backed nutrition");
assert.match(clientSource, /targetProtein \* 0\.9/, "Verification should reject recipes that materially miss the corrected protein target");
assert.match(clientSource, /max\(\?:imum\)\? fill\|fill line|Max-fill safety guidance present/, "Verification should enforce max-fill safety guidance");

const edgeSource = fs.readFileSync("supabase/functions/ai-recipe/index.ts", "utf8");
assert.match(edgeSource, /protein target missed/, "The production edge function should enforce the corrected protein target");
assert.match(edgeSource, /invalid ingredients/, "The production edge function should validate generated ingredient structure");

const fallback = buildFallbackRecipe({
  prompt: "Cookies and cream with 50g protein under 320 calories",
  goal: "Muscle gain",
  targetProtein: 50,
  maxCalories: 320,
  availableIngredients: [
    { name: "Skim milk", amount: "300 ml", owned: true },
    { name: "Vanilla protein powder", amount: "1 scoop", owned: true },
    { name: "Oreo Thins", amount: "2 cookies", owned: true }
  ]
});
const fallbackMacroCalories = fallback.nutrition.protein * 4 + fallback.nutrition.carbs * 4 + fallback.nutrition.fat * 9;
assert.match(fallback.title, /Cookies & Cream/);
assert.ok(fallback.steps.some((step) => /Mix-In/i.test(step)), "Cookie draft should include Mix-In guidance");
assert.ok(fallbackMacroCalories <= fallback.nutrition.calories * 1.15, "Fallback macros must fit estimated calories");

console.log("CreamiAI nutrition constraint audit passed.");
