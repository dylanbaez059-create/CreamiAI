import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Ingredient } from "@/domain/recipe";
import type { NutritionImport } from "@/domain/scanner";

const FRIDGE_INVENTORY_KEY = "creamiai.fridgeInventory.v1";

export type FridgeInventoryItem = Ingredient & {
  id: string;
  source: NutritionImport["source"] | "manual";
  confidence?: number;
  expiresOn?: string;
  savedAt: string;
};

export function normalizeIngredientName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(fairlife|vanilla|chocolate|frozen|nonfat|skim|reduced fat|sugar free)\b/g, " ")
    .replace(/\b(the|a|an|mix|powder)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function ingredientMatchesOwned(groceryName: string, ownedName: string) {
  const grocery = normalizeIngredientName(groceryName);
  const owned = normalizeIngredientName(ownedName);
  if (!grocery || !owned) {
    return false;
  }

  return grocery.includes(owned) || owned.includes(grocery);
}

export async function saveScanToFridge(scan: NutritionImport) {
  const current = await getFridgeInventory();
  const savedAt = new Date().toISOString();
  const incoming = scan.ingredients.map((ingredient) => ({
    ...ingredient,
    owned: true,
    id: normalizeIngredientName(ingredient.name) || ingredient.name.toLowerCase(),
    source: scan.source,
    confidence: scan.confidence,
    expiresOn: scan.expiresOn,
    savedAt
  }));
  const next = [
    ...incoming,
    ...current.filter((item) => !incoming.some((candidate) => ingredientMatchesOwned(candidate.name, item.name)))
  ];

  await AsyncStorage.setItem(FRIDGE_INVENTORY_KEY, JSON.stringify(next));
  return incoming;
}

export async function getFridgeInventory(): Promise<FridgeInventoryItem[]> {
  const raw = await AsyncStorage.getItem(FRIDGE_INVENTORY_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as FridgeInventoryItem[];
  } catch {
    await AsyncStorage.removeItem(FRIDGE_INVENTORY_KEY);
    return [];
  }
}
