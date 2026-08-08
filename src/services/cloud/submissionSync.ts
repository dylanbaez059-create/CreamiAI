import type { RecipeSubmission } from "@/domain/submission";
import { supabase } from "@/services/cloud/supabaseClient";
import { enqueueSyncItem, getSyncQueue, removeSyncItem } from "@/services/storage/syncQueue";

export async function submitRecipe(userId: string | null, submission: RecipeSubmission) {
  if (!supabase || !userId) {
    await enqueueSyncItem({ type: "recipe_submission", payload: { submission, pendingReview: true } });
    return { submitted: false, reason: "Recipe submission saved on this device and will send after sign-in." as const };
  }

  try {
    await insertSubmission(userId, submission);
  } catch (error) {
    await enqueueSyncItem({ type: "recipe_submission", payload: { submission, pendingReview: true } });
    throw error;
  }

  return { submitted: true as const };
}

export async function flushRecipeSubmissions(userId: string) {
  if (!supabase) {
    return 0;
  }

  const queued = (await getSyncQueue()).filter((item) => item.type === "recipe_submission");
  let submitted = 0;

  for (const item of queued) {
    const submission = readQueuedSubmission(item.payload);
    if (!submission) {
      await removeSyncItem(item.id);
      continue;
    }

    try {
      await insertSubmission(userId, submission);
      await removeSyncItem(item.id);
      submitted += 1;
    } catch {
      // Keep the item queued for the next authenticated refresh.
    }
  }

  return submitted;
}

async function insertSubmission(userId: string, submission: RecipeSubmission) {
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }

  const slug = submission.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "creami-recipe";
  const id = `${slug}-${Date.now().toString(36)}`;
  const { error } = await supabase.from("recipes").insert({
    id,
    title: submission.title,
    creator_id: userId,
    creator_name: submission.creatorName,
    image_url: null,
    gallery: [],
    prep_minutes: submission.prepMinutes,
    freeze_hours: submission.freezeHours,
    spin_cycle: submission.spinCycle,
    difficulty: submission.difficulty,
    serving_size: submission.servingSize,
    nutrition: submission.nutrition,
    ingredients: submission.ingredients,
    steps: submission.steps,
    tips: submission.tips,
    warnings: submission.warnings,
    alternatives: submission.alternatives,
    tags: submission.tags,
    creaminess_score: submission.creaminessScore,
    sweetness_score: submission.sweetnessScore,
    source_type: "user_submitted",
    moderation_status: "pending_review",
    source_note: submission.sourceNote
  });

  if (error) {
    throw error;
  }
}

function readQueuedSubmission(payload: unknown): RecipeSubmission | null {
  if (!payload || typeof payload !== "object" || !("submission" in payload)) {
    return null;
  }

  const submission = payload.submission;
  if (!submission || typeof submission !== "object" || !("title" in submission) || !("ingredients" in submission) || !("steps" in submission)) {
    return null;
  }

  return submission as RecipeSubmission;
}
