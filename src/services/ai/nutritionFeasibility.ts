import type { RecipeGenerationRequest } from "@/domain/ai";

const MIN_TEXTURE_CALORIES = 80;
const MIN_PROTEIN_TARGET = 10;

type ParsedTargets = {
  protein?: number;
  calories?: number;
};

export type NutritionFeasibility = {
  request: RecipeGenerationRequest;
  requestedProtein?: number;
  requestedCalories?: number;
  adjusted: boolean;
  notice?: string;
};

export function parseNutritionTargets(prompt: string): ParsedTargets {
  const proteinMatch = prompt.match(/(?:at\s+least\s+|with\s+|want\s+)?(\d{1,3})\s*(?:g|grams?)\s+(?:of\s+)?protein/i);
  const calorieLimitMatch = prompt.match(/(?:under|only|max(?:imum)?|at\s+most|less\s+than)\s+(\d{2,4})\s*(?:calories|cal|kcal)?/i);
  const calorieMatch = calorieLimitMatch ?? prompt.match(/(\d{2,4})\s*(?:calories|cal|kcal)/i);

  return {
    protein: proteinMatch ? Number(proteinMatch[1]) : undefined,
    calories: calorieMatch ? Number(calorieMatch[1]) : undefined
  };
}
export function withFeasibleTargets(input: RecipeGenerationRequest): NutritionFeasibility {
  const parsed = parseNutritionTargets(input.prompt);
  const requestedProtein = parsed.protein ?? input.targetProtein;
  const requestedCalories = parsed.calories ?? input.maxCalories;

  if (!requestedProtein || !requestedCalories) {
    return {
      request: {
        ...input,
        targetProtein: requestedProtein,
        maxCalories: requestedCalories
      },
      requestedProtein,
      requestedCalories,
      adjusted: false
    };
  }

  const proteinCalories = requestedProtein * 4;
  const availableProteinCalories = Math.max(0, requestedCalories - MIN_TEXTURE_CALORIES);
  if (proteinCalories <= availableProteinCalories) {
    return {
      request: {
        ...input,
        targetProtein: requestedProtein,
        maxCalories: requestedCalories
      },
      requestedProtein,
      requestedCalories,
      adjusted: false
    };
  }

  const adjustedProtein = Math.max(
    MIN_PROTEIN_TARGET,
    Math.floor(availableProteinCalories / 4 / 5) * 5
  );

  return {
    request: {
      ...input,
      targetProtein: adjustedProtein,
      maxCalories: requestedCalories
    },
    requestedProtein,
    requestedCalories,
    adjusted: true,
    notice: `${requestedProtein}g of protein alone is ${proteinCalories} calories, before the liquid and stabilizers a Ninja Creami needs. This recipe targets about ${adjustedProtein}g protein while staying under ${requestedCalories} calories.`
  };
}
