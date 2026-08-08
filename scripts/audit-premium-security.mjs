import assert from "node:assert/strict";
import fs from "node:fs";

const envSource = fs.readFileSync("src/config/env.ts", "utf8");
const premiumSource = fs.readFileSync("src/services/subscriptions/premiumEntitlement.ts", "utf8");
const revenueCatSource = fs.readFileSync("src/services/subscriptions/revenueCat.ts", "utf8");
const paywallSource = fs.readFileSync("src/features/premium/PaywallCard.tsx", "utf8");
const aiFunction = fs.readFileSync("supabase/functions/ai-recipe/index.ts", "utf8");
const entitlementMigration = fs.readFileSync("supabase/migrations/202607190001_secure_profile_entitlements.sql", "utf8");
const adminFunction = fs.readFileSync("supabase/functions/premium-admin/index.ts", "utf8");

assert.match(envSource, /__DEV__\s*&&\s*!isProductionApp\(\)/, "Owner preview must be development-only");
assert.match(premiumSource, /serverPremium/, "Premium UI must honor server entitlement state");
assert.match(premiumSource, /Platform\.OS === "web"[\s\S]*return false/, "Browser preview must not trust a cached Premium entitlement");
assert.match(premiumSource, /VERIFIED_CACHE_MAX_AGE_MS/, "Cached Premium state must expire unless the store verifies it again");
assert.match(revenueCatSource, /Sign in before subscribing[\s\S]*attached to your CreamiAI account/, "Purchases must be attached to an authenticated CreamiAI account");
assert.match(revenueCatSource, /Sign in before restoring[\s\S]*attached to your CreamiAI account/, "Restores must be attached to an authenticated CreamiAI account");
assert.match(revenueCatSource, /PURCHASE_CANCELLED|Purchase canceled|purchaseError\.code === "1"/, "Cancelled purchases must not grant Premium");
assert.match(revenueCatSource, /Payment is pending store approval/, "Pending purchases must remain locked until store confirmation");
assert.match(revenueCatSource, /hasPremiumEntitlement\(result\.customerInfo\)/, "Successful checkout must verify the RevenueCat entitlement before unlock");
assert.match(revenueCatSource, /isConfigured\(\)/, "RevenueCat configuration must be idempotent");
assert.match(paywallSource, /CreamiAI never receives(?: or stores)? card numbers/, "Paywall must disclose the payment-card security boundary");
assert.match(paywallSource, /!browserPreview\s*&&/, "Browser previews must not render native-store checkout controls");
assert.match(paywallSource, /Subscribe in the Android app/, "Browser paywall must explain where secure checkout is available");
assert.match(aiFunction, /premium_required/, "Production AI must enforce Premium server-side");
assert.match(aiFunction, /auth\.getUser\(\)/, "Production AI must verify the authenticated user");
assert.match(entitlementMigration, /revoke update on public\.profiles from authenticated/i, "Users must not update Premium columns");
assert.match(entitlementMigration, /grant update \(display_name, goal, weight_lbs, macro_targets, updated_at\)/i, "Profile updates must use a column allowlist");
assert.match(adminFunction, /PREMIUM_ADMIN_TOKEN/, "Complimentary grants must require a server-only token");
assert.doesNotMatch(adminFunction, /EXPO_PUBLIC_/, "Admin secrets must never be Expo public variables");

console.log("CreamiAI Premium security audit passed.");
