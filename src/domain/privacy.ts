export type PrivacyExport = {
  exportedAt: string;
  profile: unknown;
  settings: unknown;
  offlineRecipes: unknown[];
  cookingSession: unknown;
  notes: string[];
};

export type AccountDeletionResult = {
  localCleared: boolean;
  cloudRequested: boolean;
  detail: string;
};
