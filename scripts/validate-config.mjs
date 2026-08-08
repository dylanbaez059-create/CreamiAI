import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mode = process.argv.includes("--production") ? "production" : "development";
const requiredFiles = [
  "app.json",
  "package.json",
  "tsconfig.json",
  "assets/icon.png",
  "assets/adaptive-icon.png",
  "assets/splash.png",
  "supabase/migrations/202607160001_initial_schema.sql",
  "supabase/migrations/202607190001_secure_profile_entitlements.sql",
  "supabase/migrations/202607190002_recipe_source_provenance.sql",
  "supabase/migrations/202607190003_social_recipe_sources.sql",
  "supabase/functions/ai-recipe/index.ts",
  "supabase/functions/import-recipe-link/index.ts",
  "supabase/functions/smart-scanner/index.ts",
  "supabase/functions/revenuecat-webhook/index.ts",
  "supabase/functions/delete-account/index.ts",
  "supabase/functions/moderation-admin/index.ts",
  "supabase/functions/premium-admin/index.ts",
  "docs/environment.md",
  "docs/release-checklist.md",
  "docs/privacy-policy-draft.md",
  "docs/terms-of-service-draft.md",
  "docs/data-safety.md",
  "docs/security-checklist.md",
  "docs/support.md",
  "docs/official-launch-plan.md",
  "docs/phone-testing-guide.md",
  "docs/production-setup-template.json",
  "docs/production-readiness-matrix.md",
  "docs/design-qa.md",
  "docs/analytics-kpis.md",
  "docs/qa-manifest.json",
  "docs/recipe-source-registry.json",
  "scripts/audit-interactions.mjs",
  "scripts/audit-mobile-build.mjs",
  "scripts/audit-preview-actions.mjs",
  "scripts/apply-production-public-config.mjs",
  "scripts/doctor-production.mjs",
  "scripts/audit-hosting.mjs",
  "store/app-store-metadata.md",
  "store/google-play-metadata.md",
  "store/google-play-data-safety.md",
  "store/reviewer-test-plan.md",
  "store/subscription-products.md",
  "store/screenshot-plan.md",
  "scripts/audit-store-assets.mjs",
  "scripts/audit-startup.mjs",
  "scripts/audit-ai-constraints.mjs",
  "scripts/audit-premium-security.mjs",
  "scripts/audit-recipe-sources.mjs",
  "vercel.json"
];

const failures = [];
const warnings = [];

for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(root, file))) {
    failures.push(`Missing required file: ${file}`);
  }
}

const app = JSON.parse(fs.readFileSync(path.join(root, "app.json"), "utf8")).expo;
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const eas = JSON.parse(fs.readFileSync(path.join(root, "eas.json"), "utf8"));
const envExample = fs.readFileSync(path.join(root, ".env.example"), "utf8");

assert(app.name === "CreamiAI", "app.json expo.name must be CreamiAI");
assert(app.slug === "creami-ai", "app.json expo.slug must be creami-ai");
assert(Boolean(app.icon), "app icon must be configured");
assert(Boolean(app.splash?.image), "splash image must be configured");
assert(Boolean(app.ios?.bundleIdentifier), "iOS bundle identifier must be configured");
assert(Boolean(app.ios?.buildNumber), "iOS buildNumber must be configured");
assert(Boolean(app.android?.package), "Android package must be configured");
assert(Number.isInteger(app.android?.versionCode), "Android versionCode must be configured");
assert(Array.isArray(app.plugins) && app.plugins.includes("expo-camera"), "expo-camera plugin must be configured");
assert(pkg.scripts?.typecheck === "tsc --noEmit", "typecheck script must run tsc --noEmit");
assert(Boolean(pkg.scripts?.test), "test script must exist");
assert(pkg.scripts?.["start:phone"] === "expo start --lan", "phone testing script must start Expo on LAN");
assert(pkg.scripts?.["start:tunnel"] === "expo start --tunnel", "phone tunnel testing script must start Expo tunnel mode");
assert(Boolean(pkg.scripts?.["build:android:dev-apk"]), "Android development APK build script must exist");
assert(pkg.scripts?.["doctor:production"] === "node scripts/doctor-production.mjs", "production doctor script must exist");
assert(pkg.scripts?.["config:production:dry-run"] === "node scripts/apply-production-public-config.mjs --dry-run", "production config dry-run script must exist");
assert(pkg.scripts?.["config:production:apply"] === "node scripts/apply-production-public-config.mjs", "production config apply script must exist");
assert(pkg.scripts?.["audit:mobile-build"] === "node scripts/audit-mobile-build.mjs", "mobile build audit script must exist");
assert(pkg.scripts?.["audit:preview-actions"] === "node scripts/audit-preview-actions.mjs", "preview action audit script must exist");
assert(pkg.scripts?.["audit:store-assets"] === "node scripts/audit-store-assets.mjs", "store asset audit script must exist");
assert(pkg.scripts?.["audit:startup"] === "node scripts/audit-startup.mjs", "startup audit script must exist");
assert(Boolean(pkg.scripts?.["audit:ai"]) && Boolean(pkg.scripts?.["audit:premium"]) && Boolean(pkg.scripts?.["audit:catalog"]), "AI, Premium, and catalog audits must exist");
assert(Boolean(eas.build?.production), "EAS production build profile must exist");
assert(eas.build?.production?.env?.EXPO_PUBLIC_APP_ENV === "production", "EAS production build must expose EXPO_PUBLIC_APP_ENV=production");
assert(Boolean(eas.submit?.production?.android), "EAS Android submit profile must exist");
assert(Boolean(eas.submit?.production?.ios), "EAS iOS submit profile must exist");

const storeMetadata = [
  fs.readFileSync(path.join(root, "store/app-store-metadata.md"), "utf8"),
  fs.readFileSync(path.join(root, "store/google-play-metadata.md"), "utf8"),
  fs.readFileSync(path.join(root, "store/google-play-data-safety.md"), "utf8"),
  fs.readFileSync(path.join(root, "store/subscription-products.md"), "utf8"),
  fs.readFileSync(path.join(root, "store/reviewer-test-plan.md"), "utf8"),
  fs.readFileSync(path.join(root, "store/screenshot-plan.md"), "utf8")
].join("\n");
const readinessMatrix = fs.readFileSync(path.join(root, "docs/production-readiness-matrix.md"), "utf8");
const setupTemplate = fs.readFileSync(path.join(root, "docs/production-setup-template.json"), "utf8");
const supportDoc = fs.readFileSync(path.join(root, "docs/support.md"), "utf8");
const termsDraft = fs.readFileSync(path.join(root, "docs/terms-of-service-draft.md"), "utf8");
assert(storeMetadata.includes("$8/month"), "Store metadata should disclose Premium pricing at $8/month");
assert(storeMetadata.includes("CreamiAI does not collect") && storeMetadata.includes("payment"), "Store metadata should disclose that CreamiAI does not collect payment card details");
assert(storeMetadata.includes("Ninja Creami"), "Store metadata should clearly position the app for Ninja Creami recipes");
assert(storeMetadata.includes("Reviewer Flow"), "Reviewer test plan should include a reviewer flow");
assert(storeMetadata.includes("creamiai_premium_monthly") && storeMetadata.includes("creamiai_premium_yearly"), "Store metadata should define monthly and yearly product IDs");
assert(storeMetadata.includes("Required Screenshot Set") && storeMetadata.includes("Smart Fridge Premium"), "Store screenshot plan should cover launch screenshots and Premium scanner disclosure");
assert(readinessMatrix.includes("Do not ship with local AI fallback enabled in production"), "Readiness matrix should forbid production local AI fallback");
assert(readinessMatrix.includes("Do not collect or store card numbers"), "Readiness matrix should document payment-card boundary");
assert(readinessMatrix.includes("Smart Fridge") && readinessMatrix.includes("$8/month"), "Readiness matrix should preserve Smart Fridge Premium pricing");
assert(setupTemplate.includes("creamiai_premium_monthly") && setupTemplate.includes("creamiai_premium_yearly"), "Production setup template should include canonical RevenueCat products");
assert(setupTemplate.includes("edgeFunctionsDeployed") && setupTemplate.includes("delete-account") && setupTemplate.includes("moderation-admin") && setupTemplate.includes("premium-admin"), "Production setup template should track deployed Supabase functions");
assert(setupTemplate.includes("MODERATION_ADMIN_TOKEN"), "Production setup template should track the moderation admin secret");
assert(setupTemplate.includes("PREMIUM_ADMIN_TOKEN"), "Production setup template should track the Premium admin secret");
assert(fs.readFileSync(path.join(root, "scripts/apply-production-public-config.mjs"), "utf8").includes("Server secrets were not read or written"), "Production public config script should not handle server secrets");
assert(supportDoc.includes("https://creamiai-preview.vercel.app/docs/support.html"), "Support doc should include the public production support URL");
assert(supportDoc.includes("https://creamiai-preview.vercel.app/docs/privacy.html"), "Support doc should include the public privacy policy URL");
assert(supportDoc.includes("https://creamiai-preview.vercel.app/docs/terms.html"), "Support doc should include the public terms URL");
assert(termsDraft.includes("$8/month") && termsDraft.includes("$80/year"), "Terms draft should disclose planned Premium pricing");
assert(termsDraft.includes("CreamiAI does not collect, process, or store payment card numbers"), "Terms draft should document payment-card boundary");
assert(termsDraft.includes("pending_review"), "Terms draft should mention moderation status for submitted recipes");

const sourceFiles = listFiles(path.join(root, "src")).filter((file) => file.endsWith(".ts") || file.endsWith(".tsx"));
const sourceText = sourceFiles.map((file) => fs.readFileSync(file, "utf8")).join("\n");

assert(sourceText.includes("content_reports"), "Community moderation should store user content reports");
assert(sourceText.includes("submitContentReport"), "App UI should let users report recipe or community content");
assert(sourceText.includes("content_report_submitted"), "Content reporting should emit sanitized analytics");
assert(sourceText.includes("TrustBadge"), "UI trust badges should remain in use for professional credibility cues");
assert(sourceText.includes("SectionHeader"), "SectionHeader should remain in use for consistent information hierarchy");
assert(sourceText.includes("ProgressBar"), "ProgressBar should remain in use for macro and progress clarity");
assert(sourceText.includes("ServiceStatusPanel"), "Service readiness panel should remain visible in settings");
assert(sourceText.includes("PrivacyControlsPanel"), "Privacy controls should remain visible in settings");
assert(sourceText.includes("SupportPanel"), "Support panel should remain visible in settings for store readiness");
assert(sourceText.includes("Privacy Policy") && sourceText.includes("Terms"), "Settings support panel should expose privacy policy and terms links");
assert(sourceText.includes("AuthSessionProvider"), "Auth session state should be centralized instead of using only demo profile data");
assert(sourceText.includes("AuthStatusCard"), "Account and sync state should remain visible for user trust");
assert(sourceText.includes("getCloudProfile"), "Signed-in account state should read the cloud profile, including server-side Premium status");
assert(sourceText.includes("getPremiumEntitlementState"), "Premium UI should use entitlement state instead of static copy");
assert(sourceText.includes("$8/month"), "Premium and Smart Fridge pricing should clearly show $8/month");
assert(sourceText.includes("<PaywallCard />"), "Locked premium features should show the paywall details inline");
assert(sourceText.includes("premiumPlan"), "Premium pricing should come from a shared subscription plan definition");
assert(sourceText.includes("creamiai_premium_monthly") && sourceText.includes("creamiai_premium_yearly"), "Premium product IDs should be centralized in subscription domain code");
assert(sourceText.includes("purchasePremiumMonthly") && sourceText.includes("purchasePremiumYearly") && sourceText.includes("restorePremiumPurchases"), "Paywall should expose monthly, yearly, and restore actions");
assert(sourceText.includes("withSpring") && sourceText.includes("Haptics"), "Premium checkout should include polished motion and haptic feedback");
assert(sourceText.includes("setCachedPremiumEntitlement") && sourceText.includes("usePremiumEntitlement"), "Premium purchase and restore should update app entitlement state so paid features unlock");
assert(sourceText.includes("refreshPremiumEntitlement") && sourceText.includes("getCustomerInfo"), "Premium entitlement should refresh from RevenueCat customer info on app launch");
assert(sourceText.includes("addCustomerInfoUpdateListener") && sourceText.includes("removeCustomerInfoUpdateListener"), "Premium entitlement should listen for live RevenueCat customer info updates while the app is open");
assert(sourceText.includes("RevenueCat native module is unavailable in Expo Go") && sourceText.includes("require(\"react-native-purchases\")"), "RevenueCat should be lazy-loaded so Expo Go can open without the native purchase module");
assert(sourceText.includes("enqueueSyncItem"), "Cloud writes should queue offline sync work when services are unavailable");
assert(sourceText.includes("recordRecipeHistory"), "Recipe detail views should create a real local history for Home and Profile");
assert(sourceText.includes("isRecipeSavedOffline"), "Offline recipe saves should use persisted state instead of static UI");
assert(sourceText.includes("saveFavoriteRecipe"), "Recipe favorites should persist and appear in Profile");
assert(sourceText.includes("saveImportedRecipe"), "Imported recipe links should persist as real recipes after review");
assert(sourceText.includes("safeRecipeImportHost"), "Recipe import analytics should record safe source host metadata instead of raw URLs");
assert(sourceText.includes("saveAiGeneration"), "AI generated recipes should persist to local history before cloud sync");
assert(sourceText.includes("getFridgeInventory"), "AI generation should use Smart Fridge inventory when available");
assert(sourceText.includes("Fridge-aware recipe"), "AI result UI should disclose whether generation used Smart Fridge inventory");
assert(sourceText.includes("validateRecipeSubmission"), "Recipe submissions should be validated before publishing");
assert(sourceText.includes("pending_review"), "User submitted recipes should use moderation status before publication");
assert(sourceText.includes("buildNutritionWarnings"), "Scanner results should include nutrition safety warnings");
assert(sourceText.includes("expirationLabel"), "Scanner and grocery flows should surface expiration guidance");
assert(sourceText.includes("smartScannerProxyUrl"), "Smart Scanner should support a secure production proxy endpoint");
assert(sourceText.includes("isProductionApp"), "Production builds should guard against local preview fallbacks");
assert(sourceText.includes("requires the production AI proxy"), "Production AI generation should require the secure production proxy");
assert(sourceText.includes("Smart Scanner requires the production scanner proxy"), "Production Smart Scanner should require the secure scanner proxy");
assert(sourceText.includes("Recipe import requires the production import proxy"), "Production recipe import should require the secure import proxy");
assert(sourceText.includes("takePictureAsync") && sourceText.includes("imageBase64"), "Smart Fridge should capture camera frames for scanner proxy analysis");
assert(sourceText.includes("saveScanToFridge"), "Reviewed scanner results should persist to Smart Fridge inventory");
assert(sourceText.includes("scheduleIngredientExpirationReminder"), "Reviewed scanner saves should schedule ingredient expiration reminders");
assert(sourceText.includes("ingredientMatchesOwned"), "Grocery Mode should remove ingredients already owned in Smart Fridge");
assert(sourceText.includes("Ninja Creami steps"), "Recipe detail must present Ninja Creami step-by-step instructions");
assert(sourceText.includes("Spin on") && sourceText.includes("Freeze"), "Recipe data and AI fallbacks should include Ninja Creami freeze/spin language");
assert(sourceText.includes("trackEvent"), "Key product actions should be instrumented with privacy-safe analytics");
assert(sourceText.includes("SENSITIVE_KEYS"), "Analytics client should sanitize sensitive properties");

const edgeFunctionText = [
  fs.readFileSync(path.join(root, "supabase/functions/ai-recipe/index.ts"), "utf8"),
  fs.readFileSync(path.join(root, "supabase/functions/import-recipe-link/index.ts"), "utf8"),
  fs.readFileSync(path.join(root, "supabase/functions/smart-scanner/index.ts"), "utf8"),
  fs.readFileSync(path.join(root, "supabase/functions/revenuecat-webhook/index.ts"), "utf8"),
  fs.readFileSync(path.join(root, "supabase/functions/delete-account/index.ts"), "utf8"),
  fs.readFileSync(path.join(root, "supabase/functions/moderation-admin/index.ts"), "utf8"),
  fs.readFileSync(path.join(root, "supabase/functions/premium-admin/index.ts"), "utf8")
].join("\n");
assert(edgeFunctionText.includes("parseJson"), "Edge Functions should validate JSON bodies");
assert(edgeFunctionText.includes("X-Content-Type-Options"), "Edge Functions should set basic security headers");
assert(!edgeFunctionText.includes("raw: text"), "Edge Functions must not return raw model output to clients");
assert(edgeFunctionText.includes("restrictedHosts"), "Recipe import should guard social/video links from unauthorized scraping");
assert(edgeFunctionText.includes("maxImageBase64Length"), "Smart Scanner should enforce image size limits");
assert(edgeFunctionText.includes("normalizeScannerResult"), "Smart Scanner should normalize model output before returning it");
assert(edgeFunctionText.includes("verifyRevenueCatRequest") && edgeFunctionText.includes("x-revenuecat-webhook-signature"), "RevenueCat webhook should verify authorization and HMAC signature headers");
assert(edgeFunctionText.includes("subscription_events") && edgeFunctionText.includes("premium_expires_at"), "RevenueCat webhook should persist subscription events and update server-side Premium state");
assert(edgeFunctionText.includes("delete-account") || edgeFunctionText.includes("deleteUser"), "Account deletion Edge Function should delete the authenticated Supabase user");
assert(edgeFunctionText.includes("verifyModerationRequest") && edgeFunctionText.includes("MODERATION_ADMIN_TOKEN"), "Moderation admin function should require a server-only staff token");
assert(edgeFunctionText.includes("content_reports") && edgeFunctionText.includes("reviewer_note"), "Moderation admin function should review stored content reports");
assert(edgeFunctionText.includes("PREMIUM_ADMIN_TOKEN") && edgeFunctionText.includes("premium_source"), "Complimentary Premium grants must use a server-only admin function");
assert(edgeFunctionText.includes("premium_required") && edgeFunctionText.includes("auth.getUser()"), "Production AI must enforce authenticated Premium server-side");
assert(sourceText.includes("functions.invoke(\"delete-account\""), "Privacy controls should call the account deletion Edge Function when cloud is configured");
assert(envExample.includes("EXPO_PUBLIC_APP_ENV"), ".env.example should document the app environment guard");

if (/trackEvent\([^)]*prompt/.test(sourceText) || /trackEvent\([^)]*sourceUrl/.test(sourceText) || /trackEvent\([^)]*barcode/.test(sourceText)) {
  failures.push("Analytics calls must not pass raw prompt, sourceUrl, or barcode properties");
}
assert(fs.existsSync(path.join(root, "src/theme/tokens.ts")), "theme tokens must exist");
assert(fs.existsSync(path.join(root, "src/components/LaunchScreen.tsx")), "polished launch screen must exist");

if (sourceText.includes("\u00c2")) {
  failures.push("Source contains mojibake/encoding artifact U+00C2");
}

if (/letterSpacing:\s*-\d/.test(sourceText)) {
  failures.push("Negative letter spacing is not allowed in UI styles");
}

if (/fontSize:\s*\d+\s*\*\s*Dimensions|fontSize:\s*.*width/.test(sourceText)) {
  failures.push("Viewport-scaled font sizes are not allowed; use the app text scale setting");
}

const rawColorMatches = sourceText.match(/#[0-9a-fA-F]{3,8}/g) ?? [];
const tokenText = fs.readFileSync(path.join(root, "src/theme/tokens.ts"), "utf8");
const rawColorsOutsideTokens = rawColorMatches.filter((color) => !tokenText.includes(color));
if (rawColorsOutsideTokens.length > 12) {
  failures.push(`Too many raw colors outside theme tokens: ${Array.from(new Set(rawColorsOutsideTokens)).slice(0, 8).join(", ")}`);
}

const extra = app.extra ?? {};
const productionPlaceholders = [
  ["updates.url", app.updates?.url],
  ["extra.aiProxyUrl", extra.aiProxyUrl],
  ["extra.recipeImportProxyUrl", extra.recipeImportProxyUrl],
  ["extra.smartScannerProxyUrl", extra.smartScannerProxyUrl],
  ["extra.supabaseUrl", extra.supabaseUrl],
  ["extra.supabaseAnonKey", extra.supabaseAnonKey],
  ["extra.revenueCatAppleKey", extra.revenueCatAppleKey],
  ["extra.revenueCatGoogleKey", extra.revenueCatGoogleKey],
  ["extra.supportContact", extra.supportContact],
  ["extra.privacyPolicyUrl", extra.privacyPolicyUrl],
  ["extra.termsUrl", extra.termsUrl]
];

for (const [label, value] of productionPlaceholders) {
  const missing = !value || String(value).includes("REPLACE_WITH");
  if (mode === "production" && missing) {
    failures.push(`${label} must be configured for production`);
  } else if (missing) {
    warnings.push(`${label} is not configured; okay for local development, blocks production release`);
  }
}

if (mode === "production") {
  assert(app.version !== "0.1.0", "production app version should be bumped from 0.1.0 before release");
}

if (failures.length) {
  console.error("CreamiAI config validation failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

if (warnings.length) {
  console.warn("CreamiAI config validation warnings:");
  for (const warning of warnings) {
    console.warn(`- ${warning}`);
  }
}

console.log(`CreamiAI ${mode} config validation passed.`);

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}
