import type { Recipe } from "@/domain/recipe";

export type PlannerDay = {
  id: string;
  day: string;
  mealSlot: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  recipe: Recipe;
  coachNote: string;
};

export type CoachInsight = {
  id: string;
  title: string;
  body: string;
  priority: "low" | "medium" | "high";
};
