import type { Recipe } from "@/domain/recipe";
import { supabase } from "@/services/cloud/supabaseClient";
import { enqueueSyncItem } from "@/services/storage/syncQueue";

export async function syncSavedRecipe(userId: string, recipe: Recipe) {
  if (!supabase) {
    await enqueueSyncItem({ type: "saved_recipe", payload: { userId, recipe } });
    return { synced: false, reason: "Supabase not configured" as const };
  }

  const { error } = await supabase.from("saved_recipes").upsert({
    user_id: userId,
    recipe_id: recipe.id,
    recipe,
    updated_at: new Date().toISOString()
  });

  if (error) {
    await enqueueSyncItem({ type: "saved_recipe", payload: { userId, recipe } });
    throw error;
  }

  return { synced: true as const };
}
