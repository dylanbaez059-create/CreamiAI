export type UserGoal = "Cutting" | "Maintenance" | "Muscle gain" | "Bulking" | "Weight loss";

export type MacroTarget = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type CreamiUser = {
  name: string;
  goal: UserGoal;
  weightLbs: number;
  macros: MacroTarget;
  premium: boolean;
  streakDays: number;
};
