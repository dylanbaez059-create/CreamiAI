import { supabase } from "@/services/cloud/supabaseClient";
import { enqueueSyncItem } from "@/services/storage/syncQueue";

export type RecipeComment = {
  id: string;
  body: string;
  createdAt: string;
};

export async function fetchRecipeComments(recipeId: string): Promise<RecipeComment[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("recipe_comments")
    .select("id, body, created_at")
    .eq("recipe_id", recipeId)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    if (!row || typeof row.id !== "string" || typeof row.body !== "string" || typeof row.created_at !== "string") return [];
    return [{ id: row.id, body: row.body, createdAt: row.created_at }];
  });
}

export async function addRecipeComment(userId: string, recipeId: string, body: string) {
  const safeBody = body.trim();
  if (safeBody.length < 3 || safeBody.length > 500) {
    throw new Error("Comments must be between 3 and 500 characters.");
  }
  if (!supabase) {
    await enqueueSyncItem({ type: "comment", payload: { userId, recipeId, body: safeBody } });
    return { synced: false, reason: "Supabase not configured" as const };
  }

  const { error } = await supabase.from("recipe_comments").insert({
    user_id: userId,
    recipe_id: recipeId,
    body: safeBody
  });

  if (error) {
    await enqueueSyncItem({ type: "comment", payload: { userId, recipeId, body: safeBody } });
    throw error;
  }

  return { synced: true as const };
}

export async function rateRecipe(userId: string, recipeId: string, rating: number) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be a whole number from 1 to 5.");
  }
  if (!supabase) {
    await enqueueSyncItem({ type: "rating", payload: { userId, recipeId, rating } });
    return { synced: false, reason: "Supabase not configured" as const };
  }

  const { error } = await supabase.from("recipe_ratings").upsert({
    user_id: userId,
    recipe_id: recipeId,
    rating
  });

  if (error) {
    await enqueueSyncItem({ type: "rating", payload: { userId, recipeId, rating } });
    throw error;
  }

  return { synced: true as const };
}
