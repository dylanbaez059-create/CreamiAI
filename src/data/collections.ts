import type { Recipe } from "@/domain/recipe";

export type RecipeCollection = {
  id: string;
  title: string;
  description: string;
  match: (recipe: Recipe) => boolean;
};

export const recipeCollections: RecipeCollection[] = [
  {
    id: "under-300",
    title: "Under 300 calories",
    description: "Macro-friendly pints that still feel like dessert.",
    match: (recipe) => recipe.nutrition.calories < 300
  },
  {
    id: "fifty-protein",
    title: "50g protein club",
    description: "Big protein hits for lifting days and late-night cravings.",
    match: (recipe) => recipe.nutrition.protein >= 50
  },
  {
    id: "creamy",
    title: "Creamiest textures",
    description: "Bases with the best texture scores and re-spin guidance.",
    match: (recipe) => recipe.creaminessScore >= 88
  },
  {
    id: "plant-forward",
    title: "Plant-forward",
    description: "Vegan or dairy-light ideas for lighter Creami routines.",
    match: (recipe) => recipe.tags.includes("vegan")
  }
];
