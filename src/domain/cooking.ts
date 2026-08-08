export type CookingTimer = {
  id: string;
  label: string;
  durationSeconds: number;
  remainingSeconds: number;
  running: boolean;
};

export type CookingSession = {
  recipeId: string;
  activeStepIndex: number;
  completedStepIds: string[];
  timers: CookingTimer[];
};
