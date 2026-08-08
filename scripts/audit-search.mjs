import assert from "node:assert/strict";
import fs from "node:fs";

import { parseRecipeSearchIntent, rankRecipes } from "../src/services/search/recipeSearch.ts";

const recipes = [
  fixture("oreo", "Oreo Protein Cloud", 286, 52, 8, "Easy", ["Oreo Thins", "Skim milk"]),
  fixture("pumpkin-pie-protein", "Pumpkin Pie Protein Pint", 279, 32, 8, "Easy", ["Pumpkin puree", "Skim milk"]),
  fixture("slow-chocolate", "Slow Chocolate Pint", 420, 28, 18, "Medium", ["Chocolate milk", "Cream cheese"])
];

const macroResults = rankRecipes(recipes, "at least 50g protein under 300 calories");
assert.ok(macroResults.length > 0, "A feasible macro query should return a recipe");
assert.ok(macroResults.every(({ recipe }) => recipe.nutrition.protein >= 50 && recipe.nutrition.calories <= 300), "Explicit macro limits must be hard filters");

const pantryResults = rankRecipes(recipes, "I only have pumpkin and milk");
assert.ok(pantryResults.some(({ recipe }) => recipe.id === "pumpkin-pie-protein"), "Ingredient-only search should find the matching Creami recipe");
assert.ok(pantryResults.every(({ recipe }) => recipe.ingredients.some((item) => /pumpkin/i.test(item.name)) && recipe.ingredients.some((item) => /milk/i.test(item.name))), "Every ingredient constraint must be present");

const quickEasy = parseRecipeSearchIntent("easy recipe under 8 minutes");
assert.equal(quickEasy.difficulty, "Easy");
assert.equal(quickEasy.maxPrepMinutes, 8);
assert.match(fs.readFileSync("src/data/originalRecipes.ts", "utf8"), /pumpkin-pie-protein/, "The expanded offline catalog should include the tested pantry recipe");

console.log("CreamiAI search intent audit passed.");

function fixture(id, title, calories, protein, prepMinutes, difficulty, ingredientNames) {
  return {
    id,
    title,
    creator: "CreamiAI Kitchen",
    image: "",
    gallery: [],
    prepMinutes,
    freezeHours: 24,
    spinCycle: "Lite Ice Cream",
    difficulty,
    servingSize: "1 pint",
    rating: 4.8,
    saves: 0,
    nutrition: { calories, protein, carbs: 20, fat: 3, sugar: 5, fiber: 2 },
    ingredients: ingredientNames.map((name) => ({ name, amount: "1" })),
    steps: [],
    tips: [],
    warnings: [],
    alternatives: [],
    tags: protein >= 40 ? ["high protein"] : ["dessert"],
    creaminessScore: 90,
    sweetnessScore: 70
  };
}
