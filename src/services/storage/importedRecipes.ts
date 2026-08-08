import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Recipe, RecipeTag } from "@/domain/recipe";
import type { RecipeLinkImport } from "@/domain/scanner";

const IMPORTED_RECIPES_KEY = "creamiai.importedRecipes.v1";
const MAX_IMPORTED_RECIPES = 30;
const importedImage = "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1200&q=80";

export function safeRecipeImportHost(sourceUrl: string) {
  try {
    return new URL(sourceUrl).hostname.replace(/^www\./, "");
  } catch {
    return "pasted link";
  }
}

export function recipeFromLinkImport(imported: RecipeLinkImport): Recipe {
  const host = safeRecipeImportHost(imported.sourceUrl);
  const tags: RecipeTag[] = imported.nutritionEstimate.protein >= 30 ? ["high protein", "dessert"] : ["dessert"];
  const idBase = `${host}-${imported.title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return {
    id: `imported-${idBase || Date.now()}`,
    title: imported.title,
    creator: imported.creator ?? host,
    image: importedImage,
    gallery: [importedImage],
    prepMinutes: 10,
    freezeHours: 24,
    spinCycle: "Lite Ice Cream, inspect texture, then re-spin with 1-2 tbsp milk if crumbly",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: imported.nutritionEstimate,
    ingredients: imported.ingredients,
    steps: normalizeImportedCreamiSteps(imported.steps),
    tips: ["Review imported measurements before freezing.", "Taste the base before freezing and adjust sweetness carefully."],
    warnings: ["Imported nutrition is an estimate.", "Only use recipes from sources you have permission to save or adapt."],
    alternatives: [],
    tags,
    creaminessScore: 78,
    sweetnessScore: 68,
    sourceType: "imported_link",
    sourceNote: imported.extractionNote
  };
}

function normalizeImportedCreamiSteps(steps: string[]) {
  const text = steps.join(" ");
  const next = [...steps];

  if (!/\bblend|mix|whisk\b/i.test(text)) {
    next.unshift("Blend or whisk the base until smooth before freezing.");
  }
  if (!/\bfreeze|frozen\b/i.test(text)) {
    next.push("Freeze level in a Ninja Creami pint for 24 hours.");
  }
  if (!/\bspin|lite ice cream|sorbet|ice cream\b/i.test(text)) {
    next.push("Spin in the Ninja Creami using the closest matching program.");
  }
  if (!/\bre-?spin|mix-?in|scrape\b/i.test(text)) {
    next.push("Scrape down the sides, re-spin if crumbly, then use Mix-In for toppings.");
  }

  return next;
}

export async function saveImportedRecipe(imported: RecipeLinkImport) {
  const recipe = recipeFromLinkImport(imported);
  const current = await getImportedRecipes();
  const next = [recipe, ...current.filter((item) => item.id !== recipe.id)].slice(0, MAX_IMPORTED_RECIPES);
  await AsyncStorage.setItem(IMPORTED_RECIPES_KEY, JSON.stringify(next));
  return recipe;
}

export async function getImportedRecipes(): Promise<Recipe[]> {
  const raw = await AsyncStorage.getItem(IMPORTED_RECIPES_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as Recipe[];
  } catch {
    await AsyncStorage.removeItem(IMPORTED_RECIPES_KEY);
    return [];
  }
}
