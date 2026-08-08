import type { NutritionImport, RecipeLinkImport, ScanMode } from "@/domain/scanner";
import { env, isProductionApp } from "@/config/env";
import { supabase } from "@/services/cloud/supabaseClient";

type ScanFrameInput = {
  mode: ScanMode;
  imageUri?: string;
  imageBase64?: string;
  imageMimeType?: "image/jpeg" | "image/png" | "image/webp";
  barcode?: string;
  visibleText?: string;
};

export async function scanFrame(input: ScanMode | ScanFrameInput): Promise<NutritionImport> {
  const request = typeof input === "string" ? { mode: input } : input;
  if (env.smartScannerProxyUrl) {
    const response = await fetch(env.smartScannerProxyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error(`Smart Scanner proxy returned ${response.status}`);
    }

    return (await response.json()) as NutritionImport;
  }

  if (isProductionApp()) {
    throw new Error("Smart Scanner requires the production scanner proxy.");
  }

  return buildLocalPreviewScan(request.mode);
}

function buildLocalPreviewScan(mode: ScanMode): NutritionImport {
  const barcode = mode === "barcode" ? "850000000001" : undefined;
  return {
    productName: mode === "barcode" ? "Vanilla Protein Powder" : "Detected Creami Base",
    servingSize: "1 scoop",
    confidence: mode === "ingredients" ? 0.82 : 0.76,
    source: mode === "barcode" ? "barcode" : "fallback",
    barcode,
    nutrition: {
      calories: 120,
      protein: 24,
      carbs: 3,
      fat: 2,
      sugar: 1,
      fiber: 1
    },
    ingredients: [
      { name: "Protein powder", amount: "1 scoop", owned: true },
      { name: "Milk", amount: "300 ml", owned: true }
    ],
    allergens: mode === "barcode" ? ["milk"] : [],
    warnings: [
      "Local preview scan. Configure the Smart Scanner proxy before production.",
      ...(mode === "nutrition label" ? ["Nutrition was estimated from visible label text."] : [])
    ],
    expiresOn: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)
  };
}

const restrictedSocialHosts = ["youtube.com", "youtu.be", "tiktok.com", "instagram.com", "facebook.com", "x.com", "twitter.com", "reddit.com", "pinterest.com"];

export function isRestrictedSocialRecipeUrl(sourceUrl: string) {
  try {
    const host = new URL(sourceUrl).hostname.replace(/^www\./, "");
    return restrictedSocialHosts.some((restricted) => host === restricted || host.endsWith(`.${restricted}`));
  } catch {
    return false;
  }
}

export async function importRecipeLink(sourceUrl: string, pastedText?: string, rightsConfirmed = false): Promise<RecipeLinkImport> {
  if (env.recipeImportProxyUrl) {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session?.access_token) {
        headers.Authorization = `Bearer ${data.session.access_token}`;
        headers.apikey = env.supabaseAnonKey;
      }
    }
    if (isProductionApp() && !headers.Authorization) {
      throw new Error("Sign in is required to import recipes.");
    }
    const response = await fetch(env.recipeImportProxyUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ sourceUrl, pastedText: pastedText?.trim() || undefined, rightsConfirmed })
    });

    if (!response.ok) {
      throw new Error(`Recipe import proxy returned ${response.status}`);
    }

    return (await response.json()) as RecipeLinkImport;
  }

  if (isProductionApp()) {
    throw new Error("Recipe import requires the production import proxy.");
  }

  if (isRestrictedSocialRecipeUrl(sourceUrl) && !pastedText?.trim()) {
    throw new Error("Paste the creator's public recipe caption or your own notes before importing this social link.");
  }

  throw new Error("Real recipe import requires the configured secure import service. No placeholder recipe was saved.");
}
