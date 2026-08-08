import AsyncStorage from "@react-native-async-storage/async-storage";

import { plannerWeek } from "@/data/planner";
import { recipes } from "@/data/recipes";
import type { PlannerDay } from "@/domain/planner";

const PLANNER_KEY = "creamiai.planner.v1";
const mealSlots: PlannerDay["mealSlot"][] = ["Breakfast", "Lunch", "Dinner", "Snack"];

type StoredPlannerDay = Pick<PlannerDay, "id" | "day" | "mealSlot" | "coachNote"> & { recipeId: string };

export async function getPlannerWeek(): Promise<PlannerDay[]> {
  const raw = await AsyncStorage.getItem(PLANNER_KEY);
  if (!raw) return plannerWeek;

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return plannerWeek;
    const restored = parsed.map(restorePlannerDay).filter((item): item is PlannerDay => Boolean(item));
    return restored.length === plannerWeek.length ? restored : plannerWeek;
  } catch {
    await AsyncStorage.removeItem(PLANNER_KEY);
    return plannerWeek;
  }
}

export async function savePlannerWeek(days: PlannerDay[]) {
  const stored: StoredPlannerDay[] = days.map((item) => ({
    id: item.id,
    day: item.day,
    mealSlot: item.mealSlot,
    recipeId: item.recipe.id,
    coachNote: item.coachNote
  }));
  await AsyncStorage.setItem(PLANNER_KEY, JSON.stringify(stored));
}

export async function resetPlannerWeek() {
  await AsyncStorage.removeItem(PLANNER_KEY);
  return plannerWeek;
}

function restorePlannerDay(value: unknown): PlannerDay | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Partial<StoredPlannerDay>;
  const recipe = recipes.find((candidate) => candidate.id === item.recipeId);
  if (!item.id || !item.day || !item.coachNote || !mealSlots.includes(item.mealSlot as PlannerDay["mealSlot"]) || !recipe) return null;
  return { id: item.id, day: item.day, mealSlot: item.mealSlot as PlannerDay["mealSlot"], recipe, coachNote: item.coachNote };
}
