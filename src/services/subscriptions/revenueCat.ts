import { Platform } from "react-native";
import type PurchasesType from "react-native-purchases";
import type { CustomerInfo, CustomerInfoUpdateListener, PurchasesError } from "react-native-purchases";

import { env } from "@/config/env";
import { PREMIUM_ENTITLEMENT_ID, type PurchaseResult } from "@/domain/subscription";

declare const require: (name: string) => { default?: typeof PurchasesType } & typeof PurchasesType;

let purchasesModule: typeof PurchasesType | null | undefined;
let configurationPromise: Promise<void> | null = null;
let identityPromise: Promise<void> | null = null;

export function isNativeStoreCheckoutAvailable() {
  return Platform.OS === "ios" || Platform.OS === "android";
}

export async function configurePurchases(userId?: string) {
  if (!isNativeStoreCheckoutAvailable()) {
    return { configured: false, reason: "Secure checkout opens in the installed Android or iPhone app through Google Play or Apple." as const };
  }

  const apiKey = Platform.OS === "ios" ? env.revenueCatAppleKey : env.revenueCatGoogleKey;
  if (!apiKey) {
    return { configured: false, reason: "RevenueCat key not configured" as const };
  }

  const Purchases = await getPurchasesModule();
  if (!Purchases) {
    return { configured: false, reason: "RevenueCat native module is unavailable in Expo Go. Use a development build for real purchases." as const };
  }

  if (!configurationPromise) {
    configurationPromise = (async () => {
      if (!(await Purchases.isConfigured())) {
        Purchases.configure({ apiKey });
      }
    })().catch((error) => {
      configurationPromise = null;
      throw error;
    });
  }
  await configurationPromise;

  if (userId) {
    if (!identityPromise) {
      identityPromise = (async () => {
        const currentUserId = await Purchases.getAppUserID();
        if (currentUserId !== userId) {
          await Purchases.logIn(userId);
        }
      })().finally(() => {
        identityPromise = null;
      });
    }
    await identityPromise;
  }

  return { configured: true as const };
}

export async function getPremiumOffering() {
  const Purchases = await getPurchasesModule();
  if (!Purchases) {
    return null;
  }

  const offerings = await Purchases.getOfferings();
  return offerings.current;
}

export async function refreshPremiumEntitlement(userId?: string): Promise<PurchaseResult> {
  const configured = await configurePurchases(userId);
  if (!configured.configured) {
    return { ok: false, reason: configured.reason, source: "local-preview" };
  }

  const Purchases = await getPurchasesModule();
  if (!Purchases) {
    return { ok: false, reason: "RevenueCat native module is unavailable in Expo Go. Use a development build for real purchases.", source: "local-preview" };
  }

  const customerInfo = await Purchases.getCustomerInfo();
  return { ok: true, active: hasPremiumEntitlement(customerInfo), source: "revenuecat" };
}

export async function subscribeToPremiumEntitlementUpdates(userId: string | undefined, onChange: (active: boolean) => void) {
  const configured = await configurePurchases(userId);
  if (!configured.configured) {
    return () => undefined;
  }

  const Purchases = await getPurchasesModule();
  if (!Purchases) {
    return () => undefined;
  }

  const listener: CustomerInfoUpdateListener = (customerInfo) => {
    onChange(hasPremiumEntitlement(customerInfo));
  };
  Purchases.addCustomerInfoUpdateListener(listener);

  return () => {
    Purchases.removeCustomerInfoUpdateListener(listener);
  };
}

export async function purchasePremiumMonthly(userId?: string): Promise<PurchaseResult> {
  return purchasePremiumPackage("monthly", userId);
}

export async function purchasePremiumYearly(userId?: string): Promise<PurchaseResult> {
  return purchasePremiumPackage("annual", userId);
}

async function purchasePremiumPackage(period: "monthly" | "annual", userId?: string): Promise<PurchaseResult> {
  const configured = await configurePurchases(userId);
  if (!configured.configured) {
    return { ok: false, reason: configured.reason, source: "local-preview" };
  }
  if (!userId) {
    return { ok: false, reason: "Sign in before subscribing so the verified purchase is attached to your CreamiAI account.", source: "revenuecat" };
  }

  const Purchases = await getPurchasesModule();
  if (!Purchases) {
    return { ok: false, reason: "RevenueCat native module is unavailable in Expo Go. Use a development build for real purchases.", source: "local-preview" };
  }

  try {
    const offering = await getPremiumOffering();
    const selectedPackage = period === "monthly" ? offering?.monthly : offering?.annual;
    if (!selectedPackage) {
      return { ok: false, reason: `${period === "monthly" ? "Monthly" : "Yearly"} Premium is not available from this store yet.`, source: "revenuecat" };
    }

    const result = await Purchases.purchasePackage(selectedPackage);
    return { ok: true, active: hasPremiumEntitlement(result.customerInfo), source: "revenuecat" };
  } catch (error) {
    return purchaseFailure(error);
  }
}

export async function restorePremiumPurchases(userId?: string): Promise<PurchaseResult> {
  const configured = await configurePurchases(userId);
  if (!configured.configured) {
    return { ok: false, reason: configured.reason, source: "local-preview" };
  }
  if (!userId) {
    return { ok: false, reason: "Sign in before restoring so Premium can be attached to your CreamiAI account.", source: "revenuecat" };
  }

  const Purchases = await getPurchasesModule();
  if (!Purchases) {
    return { ok: false, reason: "RevenueCat native module is unavailable in Expo Go. Use a development build for real purchases.", source: "local-preview" };
  }

  try {
    const customerInfo = await Purchases.restorePurchases();
    return { ok: true, active: hasPremiumEntitlement(customerInfo), source: "revenuecat" };
  } catch {
    return { ok: false, reason: "Purchases could not be restored. Check the store account and connection, then try again.", source: "revenuecat" };
  }
}

function hasPremiumEntitlement(customerInfo: CustomerInfo) {
  return Boolean(customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID]);
}

function purchaseFailure(error: unknown): PurchaseResult {
  const purchaseError = error as Partial<PurchasesError>;
  if (purchaseError.userCancelled || purchaseError.code === "1") {
    return { ok: false, reason: "Purchase canceled. You were not charged.", source: "revenuecat" };
  }
  if (purchaseError.code === "20") {
    return { ok: false, reason: "Payment is pending store approval. Premium will unlock only after the store confirms it.", source: "revenuecat" };
  }
  if (purchaseError.code === "10" || purchaseError.code === "35") {
    return { ok: false, reason: "The store could not connect. Check your connection and try again.", source: "revenuecat" };
  }
  return { ok: false, reason: "The store did not approve the purchase. You were not granted Premium.", source: "revenuecat" };
}

async function getPurchasesModule() {
  if (purchasesModule !== undefined) {
    return purchasesModule;
  }

  try {
    const module = require("react-native-purchases");
    purchasesModule = module.default ?? module;
  } catch {
    purchasesModule = null;
  }

  return purchasesModule;
}
