import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AnalyticsEvent, AnalyticsEventName } from "@/domain/analytics";

const ANALYTICS_QUEUE_KEY = "creamiai.analyticsQueue.v1";
const SENSITIVE_KEYS = ["prompt", "email", "image", "barcode", "label", "sourceUrl", "pastedText", "name"];

export async function trackEvent(name: AnalyticsEventName, properties: Record<string, string | number | boolean | null | undefined> = {}) {
  const event: AnalyticsEvent = {
    id: `${name}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name,
    createdAt: new Date().toISOString(),
    properties: sanitizeProperties(properties)
  };

  const queue = await getAnalyticsQueue();
  await AsyncStorage.setItem(ANALYTICS_QUEUE_KEY, JSON.stringify([...queue, event].slice(-250)));
  return event;
}

export async function getAnalyticsQueue(): Promise<AnalyticsEvent[]> {
  const raw = await AsyncStorage.getItem(ANALYTICS_QUEUE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as AnalyticsEvent[];
  } catch {
    await AsyncStorage.removeItem(ANALYTICS_QUEUE_KEY);
    return [];
  }
}

export async function clearAnalyticsQueue() {
  await AsyncStorage.removeItem(ANALYTICS_QUEUE_KEY);
}

function sanitizeProperties(properties: Record<string, string | number | boolean | null | undefined>) {
  return Object.fromEntries(
    Object.entries(properties)
      .filter(([key, value]) => value !== undefined && !SENSITIVE_KEYS.some((sensitive) => key.toLowerCase().includes(sensitive.toLowerCase())))
      .map(([key, value]) => [key, value ?? null])
  );
}
