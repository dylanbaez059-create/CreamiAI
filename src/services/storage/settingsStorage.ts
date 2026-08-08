import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AppSettings } from "@/domain/settings";

const SETTINGS_KEY = "creamiai.settings.v1";

export const defaultSettings: AppSettings = {
  themePreference: "system",
  language: "en",
  largeText: false,
  haptics: true,
  shoppingReminders: true,
  expirationReminders: true,
  reduceMotion: false,
  machineModel: "standard",
  measurementSystem: "metric"
};

export async function getSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) {
    return defaultSettings;
  }

  try {
    return { ...defaultSettings, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    await AsyncStorage.removeItem(SETTINGS_KEY);
    return defaultSettings;
  }
}

export async function saveSettings(settings: AppSettings) {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
