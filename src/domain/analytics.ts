export type AnalyticsEventName =
  | "onboarding_completed"
  | "recipe_opened"
  | "recipe_favorited"
  | "recipe_link_imported"
  | "recipe_saved_offline"
  | "search_performed"
  | "ai_recipe_generated"
  | "scanner_mode_selected"
  | "scanner_result_reviewed"
  | "premium_cta_tapped"
  | "recipe_submitted"
  | "content_report_submitted"
  | "legal_link_opened"
  | "support_opened"
  | "privacy_export_requested"
  | "account_deletion_requested";

export type AnalyticsEvent = {
  id: string;
  name: AnalyticsEventName;
  createdAt: string;
  properties: Record<string, string | number | boolean | null>;
};
