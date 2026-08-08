import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Recipe } from "@/domain/recipe";

const SAVED_RECIPES_KEY = "creamiai.savedRecipes.v1";
const RECIPE_HISTORY_KEY = "creamiai.recipeHistory.v1";
const FAVORITE_RECIPES_KEY = "creamiai.favoriteRecipes.v1";
const MAX_HISTORY_ITEMS = 20;

export async function saveRecipeOffline(recipe: Recipe) {
  const current = await getOfflineRecipes();
  const next = [recipe, ...current.filter((item) => item.id !== recipe.id)];
  await AsyncStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(next));
}

export async function removeOfflineRecipe(recipeId: string) {
  const current = await getOfflineRecipes();
  await AsyncStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(current.filter((recipe) => recipe.id !== recipeId)));
}

export async function getOfflineRecipes(): Promise<Recipe[]> {
  const raw = await AsyncStorage.getItem(SAVED_RECIPES_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as Recipe[];
  } catch {
    await AsyncStorage.removeItem(SAVED_RECIPES_KEY);
    return [];
  }
}

export async function isRecipeSavedOffline(recipeId: string) {
  const current = await getOfflineRecipes();
  return current.some((recipe) => recipe.id === recipeId);
}

export async function recordRecipeHistory(recipe: Recipe) {
  const current = await getRecipeHistory();
  const next = [recipe, ...current.filter((item) => item.id !== recipe.id)].slice(0, MAX_HISTORY_ITEMS);
  await AsyncStorage.setItem(RECIPE_HISTORY_KEY, JSON.stringify(next));
}

export async function getRecipeHistory(): Promise<Recipe[]> {
  const raw = await AsyncStorage.getItem(RECIPE_HISTORY_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as Recipe[];
  } catch {
    await AsyncStorage.removeItem(RECIPE_HISTORY_KEY);
    return [];
  }
}

export async function saveFavoriteRecipe(recipe: Recipe) {
  const current = await getFavoriteRecipes();
  const next = [recipe, ...current.filter((item) => item.id !== recipe.id)];
  await AsyncStorage.setItem(FAVORITE_RECIPES_KEY, JSON.stringify(next));
}

export async function removeFavoriteRecipe(recipeId: string) {
  const current = await getFavoriteRecipes();
  await AsyncStorage.setItem(FAVORITE_RECIPES_KEY, JSON.stringify(current.filter((recipe) => recipe.id !== recipeId)));
}

export async function isFavoriteRecipe(recipeId: string) {
  const current = await getFavoriteRecipes();
  return current.some((recipe) => recipe.id === recipeId);
}

export async function getFavoriteRecipes(): Promise<Recipe[]> {
  const raw = await AsyncStorage.getItem(FAVORITE_RECIPES_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as Recipe[];
  } catch {
    await AsyncStorage.removeItem(FAVORITE_RECIPES_KEY);
    return [];
  }
}
