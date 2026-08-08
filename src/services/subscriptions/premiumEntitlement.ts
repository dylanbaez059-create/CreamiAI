import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

import { currentUser } from "@/data/recipes";
import { isOwnerPreviewEnabled } from "@/config/env";
import { refreshPremiumEntitlement, subscribeToPremiumEntitlementUpdates } from "@/services/subscriptions/revenueCat";

const PREMIUM_ENTITLEMENT_KEY = "creamiai.premiumEntitlement.v1";
const VERIFIED_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const listeners = new Set<(active: boolean) => void>();

export async function getCachedPremiumEntitlement() {
  if (Platform.OS === "web") {
    return false;
  }

  const raw = await AsyncStorage.getItem(PREMIUM_ENTITLEMENT_KEY);
  if (!raw) {
    return currentUser.premium;
  }

  try {
    const parsed = JSON.parse(raw) as { active?: boolean; verifiedAt?: string };
    const verifiedAt = parsed.verifiedAt ? new Date(parsed.verifiedAt).getTime() : 0;
    if (!verifiedAt || Date.now() - verifiedAt > VERIFIED_CACHE_MAX_AGE_MS) {
      await AsyncStorage.removeItem(PREMIUM_ENTITLEMENT_KEY);
      return false;
    }
    return Boolean(parsed.active);
  } catch {
    await AsyncStorage.removeItem(PREMIUM_ENTITLEMENT_KEY);
    return currentUser.premium;
  }
}

export async function setCachedPremiumEntitlement(active: boolean) {
  await AsyncStorage.setItem(
    PREMIUM_ENTITLEMENT_KEY,
    JSON.stringify({
      active,
      verifiedAt: new Date().toISOString()
    })
  );
  listeners.forEach((listener) => listener(active));
}

export function subscribePremiumEntitlement(listener: (active: boolean) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePremiumEntitlement(userId?: string, serverPremium = false) {
  const previewActive = isOwnerPreviewEnabled();
  const [subscriptionActive, setSubscriptionActive] = useState(currentUser.premium);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    let unsubscribeRevenueCat: (() => void) | undefined;
    getCachedPremiumEntitlement()
      .then((cached) => {
        if (mounted) {
          setSubscriptionActive(cached);
          setReady(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setReady(true);
        }
      });

    refreshPremiumEntitlement(userId)
      .then(async (result) => {
        if (!result.ok) {
          return;
        }

        await setCachedPremiumEntitlement(result.active);
        if (mounted) {
          setSubscriptionActive(result.active);
          setReady(true);
        }
      })
      .catch(() => undefined);

    subscribeToPremiumEntitlementUpdates(userId, async (next) => {
      await setCachedPremiumEntitlement(next);
      if (mounted) {
        setSubscriptionActive(next);
        setReady(true);
      }
    })
      .then((unsubscribe) => {
        unsubscribeRevenueCat = unsubscribe;
      })
      .catch(() => undefined);

    const unsubscribe = subscribePremiumEntitlement((next) => {
      if (mounted) {
        setSubscriptionActive(next);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
      unsubscribeRevenueCat?.();
    };
  }, [userId]);

  return {
    active: previewActive || serverPremium || subscriptionActive,
    ready: previewActive || serverPremium || ready,
    source: previewActive ? "owner-preview" : serverPremium ? "complimentary" : subscriptionActive ? "store" : "free"
  };
}
