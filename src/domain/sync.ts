export type SyncQueueItem = {
  id: string;
  type: "saved_recipe" | "recipe_submission" | "grocery_item" | "fridge_item" | "ai_generation" | "comment" | "rating" | "content_report" | "account_delete";
  payload: unknown;
  createdAt: string;
  attempts: number;
};
