import type { Ingredient, Nutrition } from "@/domain/recipe";
import type { UserGoal } from "@/domain/user";

export type RecipeGenerationRequest = {
  prompt: string;
  goal: UserGoal;
  targetProtein?: number;
  maxCalories?: number;
  availableIngredients: Ingredient[];
};

export type GeneratedCreamiRecipe = {
  title: string;
  ingredients: Ingredient[];
  nutrition: Nutrition;
  tasteEstimate: string;
  creaminessScore: number;
  sweetnessScore: number;
  difficulty: "Easy" | "Medium" | "Advanced";
  freezeInstructions: string;
  spinInstructions: string;
  respinRecommendation: string;
  substitutions: string[];
  shoppingList: Ingredient[];
  steps: string[];
  constraintNotice?: string;
  generationProvider?: "openai" | "nvidia";
  verification?: {
    status: "checked";
    checks: string[];
    nutritionBasis: "estimate" | "label-backed";
    checkedAt: string;
  };
};
