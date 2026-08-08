import type { GeneratedCreamiRecipe, RecipeGenerationRequest } from "@/domain/ai";
import { supabase } from "@/services/cloud/supabaseClient";
import { enqueueSyncItem } from "@/services/storage/syncQueue";

export async function syncAiGeneration(userId: string | null, provider: string, request: RecipeGenerationRequest, recipe: GeneratedCreamiRecipe) {
  if (!supabase || !userId) {
    await enqueueSyncItem({ type: "ai_generation", payload: { userId, provider, request, recipe } });
    return { synced: false, reason: "Supabase or user not configured" as const };
  }

  const { error } = await supabase.from("ai_generations").insert({
    user_id: userId,
    provider,
    prompt: request.prompt,
    recipe
  });

  if (error) {
    await enqueueSyncItem({ type: "ai_generation", payload: { userId, provider, request, recipe } });
    throw error;
  }

  return { synced: true as const };
}
