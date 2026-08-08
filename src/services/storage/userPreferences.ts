import AsyncStorage from "@react-native-async-storage/async-storage";

import type { CreamiUser, UserGoal } from "@/domain/user";

const ONBOARDING_KEY = "creamiai.onboardingComplete.v1";
const USER_KEY = "creamiai.user.v1";

export async function isOnboardingComplete() {
  return (await AsyncStorage.getItem(ONBOARDING_KEY)) === "true";
}

export async function completeOnboarding(user: CreamiUser) {
  await AsyncStorage.multiSet([
    [ONBOARDING_KEY, "true"],
    [USER_KEY, JSON.stringify(user)]
  ]);
}

export async function getSavedUser(): Promise<CreamiUser | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as CreamiUser;
  } catch {
    await AsyncStorage.removeItem(USER_KEY);
    return null;
  }
}

export function macroPresetForGoal(goal: UserGoal) {
  switch (goal) {
    case "Bulking":
      return { calories: 2600, protein: 165, carbs: 320, fat: 75 };
    case "Cutting":
    case "Weight loss":
      return { calories: 1750, protein: 150, carbs: 145, fat: 55 };
    case "Muscle gain":
      return { calories: 2200, protein: 155, carbs: 225, fat: 65 };
    case "Maintenance":
    default:
      return { calories: 2050, protein: 135, carbs: 220, fat: 62 };
  }
}
