import AsyncStorage from "@react-native-async-storage/async-storage";

import type { GeneratedCreamiRecipe, RecipeGenerationRequest } from "@/domain/ai";

const AI_HISTORY_KEY = "creamiai.aiHistory.v1";
const MAX_AI_HISTORY_ITEMS = 25;

export type AiGenerationHistoryItem = {
  id: string;
  createdAt: string;
  provider: string;
  request: RecipeGenerationRequest;
  recipe: GeneratedCreamiRecipe;
};

export async function saveAiGeneration(provider: string, request: RecipeGenerationRequest, recipe: GeneratedCreamiRecipe) {
  const current = await getAiGenerationHistory();
  const item: AiGenerationHistoryItem = {
    id: `${Date.now()}-${recipe.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
    createdAt: new Date().toISOString(),
    provider,
    request,
    recipe
  };
  const next = [item, ...current].slice(0, MAX_AI_HISTORY_ITEMS);
  await AsyncStorage.setItem(AI_HISTORY_KEY, JSON.stringify(next));
  return item;
}

export async function getAiGenerationHistory(): Promise<AiGenerationHistoryItem[]> {
  const raw = await AsyncStorage.getItem(AI_HISTORY_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as AiGenerationHistoryItem[];
  } catch {
    await AsyncStorage.removeItem(AI_HISTORY_KEY);
    return [];
  }
}
