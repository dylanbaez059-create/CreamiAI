import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

import type { FridgeInventoryItem } from "@/services/storage/fridgeInventory";

export async function requestReminderPermissions() {
  if (Platform.OS === "web" || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return false;
  }

  const Notifications = await import("expo-notifications");
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

export async function scheduleSpinReminder(recipeTitle: string, freezeHours: number) {
  const granted = await requestReminderPermissions();
  if (!granted) {
    return null;
  }

  const Notifications = await import("expo-notifications");

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Your Creami pint is ready",
      body: `${recipeTitle} has finished its ${freezeHours}-hour freeze.`
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(60, freezeHours * 60 * 60)
    }
  });
}

export async function scheduleIngredientExpirationReminder(item: FridgeInventoryItem) {
  if (!item.expiresOn) {
    return null;
  }

  const expiresAt = new Date(item.expiresOn).getTime();
  if (!Number.isFinite(expiresAt)) {
    return null;
  }

  const reminderAt = expiresAt - 24 * 60 * 60 * 1000;
  const seconds = Math.floor((reminderAt - Date.now()) / 1000);
  if (seconds < 60) {
    return null;
  }

  const granted = await requestReminderPermissions();
  if (!granted) {
    return null;
  }

  const Notifications = await import("expo-notifications");

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Use this before it expires",
      body: `${item.name} is in your Smart Fridge. CreamiAI can turn it into a Ninja Creami pint.`
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds
    }
  });
}
