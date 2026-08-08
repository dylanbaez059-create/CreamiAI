import type { Ingredient, Nutrition } from "@/domain/recipe";

export type ScanMode = "ingredients" | "nutrition label" | "barcode" | "recipe link";

export type NutritionImport = {
  productName: string;
  servingSize: string;
  nutrition: Nutrition;
  ingredients: Ingredient[];
  confidence: number;
  source: "camera" | "barcode" | "manual" | "fallback";
  barcode?: string;
  allergens: string[];
  warnings: string[];
  expiresOn?: string;
};

export type RecipeLinkImport = {
  sourceUrl: string;
  title: string;
  creator?: string;
  ingredients: Ingredient[];
  steps: string[];
  nutritionEstimate: Nutrition;
  extractionNote: string;
};
