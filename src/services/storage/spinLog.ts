import AsyncStorage from "@react-native-async-storage/async-storage";

import type { SpinLogEntry } from "@/domain/spinLog";

const SPIN_LOG_KEY = "creamiai.spinLog.v1";
const MAX_SPIN_LOGS = 100;

export async function getSpinLogs(): Promise<SpinLogEntry[]> {
  const raw = await AsyncStorage.getItem(SPIN_LOG_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter(isSpinLogEntry).slice(0, MAX_SPIN_LOGS) : [];
  } catch {
    await AsyncStorage.removeItem(SPIN_LOG_KEY);
    return [];
  }
}

export async function saveSpinLog(entry: Omit<SpinLogEntry, "id" | "createdAt">) {
  const next: SpinLogEntry = {
    ...entry,
    id: `${entry.recipeId}-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  const current = await getSpinLogs();
  await AsyncStorage.setItem(SPIN_LOG_KEY, JSON.stringify([next, ...current].slice(0, MAX_SPIN_LOGS)));
  return next;
}

function isSpinLogEntry(value: unknown): value is SpinLogEntry {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<SpinLogEntry>;
  return typeof item.id === "string" && typeof item.recipeId === "string" && typeof item.recipeTitle === "string" && typeof item.createdAt === "string" && typeof item.texture === "string" && typeof item.rating === "number" && typeof item.spinCount === "number" && typeof item.note === "string";
}
