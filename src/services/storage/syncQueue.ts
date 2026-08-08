import AsyncStorage from "@react-native-async-storage/async-storage";

import type { SyncQueueItem } from "@/domain/sync";

const SYNC_QUEUE_KEY = "creamiai.syncQueue.v1";

export async function enqueueSyncItem(item: Omit<SyncQueueItem, "id" | "createdAt" | "attempts">) {
  const current = await getSyncQueue();
  const next: SyncQueueItem = {
    ...item,
    id: `${item.type}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
    attempts: 0
  };
  await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify([...current, next]));
  return next;
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  const raw = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as SyncQueueItem[];
  } catch {
    await AsyncStorage.removeItem(SYNC_QUEUE_KEY);
    return [];
  }
}

export async function clearSyncQueue() {
  await AsyncStorage.removeItem(SYNC_QUEUE_KEY);
}

export async function removeSyncItem(id: string) {
  const current = await getSyncQueue();
  await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(current.filter((item) => item.id !== id)));
}
