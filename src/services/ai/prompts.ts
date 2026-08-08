import type { RecipeGenerationRequest } from "@/domain/ai";

export function buildRecipePrompt(request: RecipeGenerationRequest) {
  const owned = request.availableIngredients
    .filter((ingredient) => ingredient.owned !== false)
    .map((ingredient) => `${ingredient.amount} ${ingredient.name}`)
    .join(", ");

  return [
    "You are CreamiAI, an expert Ninja Creami recipe developer and nutrition assistant.",
    "Return strict JSON only with title, ingredients, nutrition, tasteEstimate, creaminessScore, sweetnessScore, difficulty, freezeInstructions, spinInstructions, respinRecommendation, substitutions, shoppingList, and steps.",
    "Prioritize food safety, realistic Creami texture, macro accuracy estimates, and ingredients the user owns.",
    "Every recipe must fit one Ninja Creami pint and include numbered preparation, level freezing for 24 hours, a named Ninja Creami spin program, re-spin guidance, and Mix-In guidance when applicable.",
    "Nutrition must be physically possible: protein contributes 4 calories per gram, carbohydrates 4, and fat 9. Never claim impossible macros.",
    "Use owned ingredients for the recipe base whenever possible. Put any needed ingredients the user does not own only in shoppingList, not in ingredients.",
    `User goal: ${request.goal}.`,
    request.targetProtein ? `Target protein: at least ${request.targetProtein}g.` : "",
    request.maxCalories ? `Max calories: ${request.maxCalories}.` : "",
    `Available ingredients: ${owned || "unknown"}.`,
    `User request: ${request.prompt}`,
    "The explicit target protein and max calorie lines above are the corrected limits and override any conflicting numbers in the original user request."
  ]
    .filter(Boolean)
    .join("\n");
}
