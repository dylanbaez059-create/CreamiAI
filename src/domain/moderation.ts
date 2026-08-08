export type ReportableContentType = "recipe" | "comment" | "community_post";

export type ContentReportReason =
  | "unsafe_recipe"
  | "incorrect_nutrition"
  | "allergen_or_medical"
  | "inappropriate_content"
  | "spam_or_scam"
  | "copyright_or_impersonation";

export type ContentReportInput = {
  contentType: ReportableContentType;
  contentId: string;
  reason: ContentReportReason;
  reporterId?: string;
  recipeId?: string;
  note?: string;
};
