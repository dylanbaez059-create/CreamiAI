import type { Ingredient, Nutrition, RecipeTag } from "@/domain/recipe";

export type RecipeSubmission = {
  title: string;
  creatorName: string;
  prepMinutes: number;
  freezeHours: number;
  spinCycle: string;
  difficulty: "Easy" | "Medium" | "Advanced";
  servingSize: string;
  ingredients: Ingredient[];
  steps: string[];
  tips: string[];
  warnings: string[];
  alternatives: string[];
  nutrition: Nutrition;
  tags: RecipeTag[];
  creaminessScore: number;
  sweetnessScore: number;
  sourceNote: string;
};

export type SubmissionValidation = {
  valid: boolean;
  issues: string[];
  warnings: string[];
};
