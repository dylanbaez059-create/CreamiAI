export const PREMIUM_ENTITLEMENT_ID = "premium";
export const PREMIUM_MONTHLY_PRODUCT_ID = "creamiai_premium_monthly";
export const PREMIUM_YEARLY_PRODUCT_ID = "creamiai_premium_yearly";

export const premiumPlan = {
  monthlyProductId: PREMIUM_MONTHLY_PRODUCT_ID,
  monthlyPriceLabel: "$8",
  monthlyPeriodLabel: "per month",
  yearlyProductId: PREMIUM_YEARLY_PRODUCT_ID,
  yearlyPriceLabel: "$80",
  yearlyPeriodLabel: "per year",
  smartFridgePriceLabel: "$8/month"
} as const;

export type PurchaseResult =
  | { ok: true; active: boolean; source: "revenuecat" }
  | { ok: false; reason: string; source: "local-preview" | "revenuecat" };
