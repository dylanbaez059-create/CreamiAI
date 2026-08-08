import AsyncStorage from "@react-native-async-storage/async-storage";

import { grocerySeed } from "@/data/recipes";
import type { GroceryItem } from "@/domain/recipe";

const GROCERY_KEY = "creamiai.grocery.v1";

export async function getGroceryItems(): Promise<GroceryItem[]> {
  const raw = await AsyncStorage.getItem(GROCERY_KEY);
  if (!raw) return grocerySeed;

  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter(isGroceryItem) : grocerySeed;
  } catch {
    await AsyncStorage.removeItem(GROCERY_KEY);
    return grocerySeed;
  }
}

export async function saveGroceryItems(items: GroceryItem[]) {
  await AsyncStorage.setItem(GROCERY_KEY, JSON.stringify(items));
}

function isGroceryItem(value: unknown): value is GroceryItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<GroceryItem>;
  return typeof item.id === "string" && typeof item.name === "string" && typeof item.aisle === "string" && typeof item.amount === "string" && typeof item.checked === "boolean";
}
