import { Platform } from "react-native";

import { env } from "@/config/env";
import type { PremiumEntitlementState, ServiceStatus } from "@/domain/serviceStatus";
import { currentUser } from "@/data/recipes";

export function getServiceStatuses(): ServiceStatus[] {
  return [
    {
      id: "ai",
      label: "AI recipe generation",
      state: env.aiProxyUrl ? "ready" : "local",
      detail: env.aiProxyUrl ? "Secure server AI proxy configured." : "Using Ollama/offline fallback until the AI proxy URL is configured."
    },
    {
      id: "recipe-import",
      label: "Recipe link import",
      state: env.recipeImportProxyUrl ? "ready" : "local",
      detail: env.recipeImportProxyUrl ? "Server import endpoint configured." : "Local cautious import fallback is active."
    },
    {
      id: "smart-scanner",
      label: "Smart Scanner",
      state: env.smartScannerProxyUrl ? "ready" : "local",
      detail: env.smartScannerProxyUrl ? "Secure scanner endpoint configured for OCR and barcode parsing." : "Local preview scan is active until the scanner proxy URL is configured."
    },
    {
      id: "cloud-sync",
      label: "Cloud sync",
      state: env.supabaseUrl && env.supabaseAnonKey ? "ready" : "missing",
      detail: env.supabaseUrl && env.supabaseAnonKey ? "Supabase project configured." : "Supabase URL and anon key are required for auth and sync."
    },
    {
      id: "premium",
      label: "Premium purchases",
      state: Platform.OS === "web" ? "local" : getRevenueCatKey() ? "ready" : "missing",
      detail: Platform.OS === "web"
        ? "Browser preview only. Secure purchases open through Apple or Google in the installed app."
        : getRevenueCatKey()
          ? "RevenueCat public SDK key configured for this platform."
          : "RevenueCat key is required before live purchases."
    },
    {
      id: "local-ai",
      label: "Local Ollama",
      state: env.ollamaBaseUrl ? "local" : "missing",
      detail: env.ollamaBaseUrl ? `${env.ollamaModel} at ${env.ollamaBaseUrl}` : "Ollama is optional but useful for local AI development."
    }
  ];
}

export function getPremiumEntitlementState(): PremiumEntitlementState {
  const configured = Platform.OS !== "web" && Boolean(getRevenueCatKey());
  return {
    configured,
    active: currentUser.premium,
    source: configured ? "revenuecat" : "local-preview",
    detail: configured
      ? "RevenueCat can provide live entitlement state and the app caches a recent verified result."
      : Platform.OS === "web"
        ? "Browser preview cannot process native store purchases."
        : "RevenueCat must be configured before purchases can open."
  };
}

function getRevenueCatKey() {
  return Platform.OS === "ios" ? env.revenueCatAppleKey : env.revenueCatGoogleKey;
}
