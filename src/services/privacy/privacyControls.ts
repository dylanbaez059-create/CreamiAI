import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AccountDeletionResult, PrivacyExport } from "@/domain/privacy";
import { supabase } from "@/services/cloud/supabaseClient";
import { getOfflineRecipes } from "@/services/storage/offlineRecipes";
import { getSettings } from "@/services/storage/settingsStorage";
import { getSavedUser } from "@/services/storage/userPreferences";
import { clearSyncQueue, enqueueSyncItem } from "@/services/storage/syncQueue";

const COOKING_SESSION_KEY = "creamiai.cookingSession.v1";

export async function buildPrivacyExport(): Promise<PrivacyExport> {
  const [profile, settings, offlineRecipes, cookingSession] = await Promise.all([
    getSavedUser(),
    getSettings(),
    getOfflineRecipes(),
    AsyncStorage.getItem(COOKING_SESSION_KEY)
  ]);

  return {
    exportedAt: new Date().toISOString(),
    profile,
    settings,
    offlineRecipes,
    cookingSession: cookingSession ? JSON.parse(cookingSession) : null,
    notes: [
      "This export contains local CreamiAI data available on this device.",
      "Cloud account exports require a configured Supabase project and authenticated user."
    ]
  };
}

export async function requestAccountDeletion(): Promise<AccountDeletionResult> {
  if (!supabase) {
    await enqueueSyncItem({ type: "account_delete", payload: { requestedAt: new Date().toISOString() } });
    return {
      localCleared: false,
      cloudRequested: false,
      detail: "Cloud sync is not configured. Deletion request was queued locally."
    };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    await clearLocalPrivateData();
    return {
      localCleared: true,
      cloudRequested: false,
      detail: "No cloud session was active. Local private data was cleared on this device."
    };
  }

  const { error } = await supabase.functions.invoke("delete-account", {
    method: "POST"
  });
  if (error) {
    await enqueueSyncItem({ type: "account_delete", payload: { requestedAt: new Date().toISOString(), reason: error.message } });
    return {
      localCleared: false,
      cloudRequested: false,
      detail: "Cloud deletion could not be completed. The request was queued locally and no server data was deleted yet."
    };
  }

  await supabase.auth.signOut();
  await clearLocalPrivateData();

  return {
    localCleared: true,
    cloudRequested: true,
    detail: "Cloud account deletion completed. Local private data was cleared on this device."
  };
}

export async function clearLocalPrivateData() {
  await AsyncStorage.multiRemove([
    "creamiai.onboardingComplete.v1",
    "creamiai.user.v1",
    "creamiai.savedRecipes.v1",
    "creamiai.cookingSession.v1",
    "creamiai.settings.v1",
    "creamiai.premiumEntitlement.v1"
  ]);
  await clearSyncQueue();
}
