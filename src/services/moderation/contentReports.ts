import type { ContentReportInput } from "@/domain/moderation";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { supabase } from "@/services/cloud/supabaseClient";
import { enqueueSyncItem } from "@/services/storage/syncQueue";

export const contentReportReasons = [
  { id: "unsafe_recipe", label: "Unsafe recipe or steps" },
  { id: "incorrect_nutrition", label: "Wrong nutrition or macros" },
  { id: "allergen_or_medical", label: "Allergen or medical concern" },
  { id: "inappropriate_content", label: "Inappropriate content" },
  { id: "spam_or_scam", label: "Spam or scam" },
  { id: "copyright_or_impersonation", label: "Copyright or impersonation" }
] as const;

export async function submitContentReport(input: ContentReportInput) {
  const payload = {
    reporter_id: input.reporterId ?? null,
    content_type: input.contentType,
    content_id: input.contentId,
    recipe_id: input.recipeId ?? null,
    reason: input.reason,
    note: input.note ?? null
  };

  if (!supabase || !input.reporterId) {
    await enqueueSyncItem({ type: "content_report", payload });
    await trackEvent("content_report_submitted", {
      contentType: input.contentType,
      reason: input.reason,
      queued: true
    }).catch(() => undefined);
    return { synced: false, reason: "Report saved for sync" as const };
  }

  const { error } = await supabase.from("content_reports").insert(payload);

  if (error) {
    await enqueueSyncItem({ type: "content_report", payload });
    throw error;
  }

  await trackEvent("content_report_submitted", {
    contentType: input.contentType,
    reason: input.reason,
    queued: false
  }).catch(() => undefined);
  return { synced: true as const };
}
