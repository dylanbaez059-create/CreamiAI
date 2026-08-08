import AsyncStorage from "@react-native-async-storage/async-storage";

import type { CookingSession } from "@/domain/cooking";

const COOKING_SESSION_KEY = "creamiai.cookingSession.v1";

export async function saveCookingSession(session: CookingSession) {
  await AsyncStorage.setItem(COOKING_SESSION_KEY, JSON.stringify(session));
}

export async function getCookingSession(recipeId: string): Promise<CookingSession | null> {
  const raw = await AsyncStorage.getItem(COOKING_SESSION_KEY);
  if (!raw) {
    return null;
  }

  try {
    const session = JSON.parse(raw) as CookingSession;
    return session.recipeId === recipeId ? session : null;
  } catch {
    await AsyncStorage.removeItem(COOKING_SESSION_KEY);
    return null;
  }
}
