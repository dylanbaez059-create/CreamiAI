import type { Recipe, RecipeTag } from "@/domain/recipe";

export type RecipeSearchIntent = {
  query: string;
  maxCalories?: number;
  minProtein?: number;
  maxPrepMinutes?: number;
  difficulty?: Recipe["difficulty"];
  ingredients: string[];
  tags: RecipeTag[];
  texture?: "creamy" | "sweet";
};

export type RankedRecipe = {
  recipe: Recipe;
  score: number;
  reasons: string[];
};
