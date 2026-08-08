import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const app = JSON.parse(fs.readFileSync(path.join(root, "app.json"), "utf8")).expo;
const envExample = fs.readFileSync(path.join(root, ".env.example"), "utf8");
const subscription = fs.readFileSync(path.join(root, "src/domain/subscription.ts"), "utf8");
const aiClient = fs.readFileSync(path.join(root, "src/services/ai/aiClient.ts"), "utf8");
const scanClient = fs.readFileSync(path.join(root, "src/services/scanner/scanClient.ts"), "utf8");
const envConfig = fs.readFileSync(path.join(root, "src/config/env.ts"), "utf8");
const storeFiles = [
  "store/app-store-metadata.md",
  "store/google-play-metadata.md",
  "store/google-play-data-safety.md",
  "store/reviewer-test-plan.md",
  "store/subscription-products.md"
];
const blockers = [];
const warnings = [];

for (const file of storeFiles) {
  if (!fs.existsSync(path.join(root, file))) {
    blockers.push(`Missing store artifact: ${file}`);
  }
}

check("EAS update URL", app.updates?.url, (value) => Boolean(value) && !String(value).includes("REPLACE_WITH"));
check("AI proxy URL", app.extra?.aiProxyUrl);
check("Recipe import proxy URL", app.extra?.recipeImportProxyUrl);
check("Smart Scanner proxy URL", app.extra?.smartScannerProxyUrl);
check("Supabase URL", app.extra?.supabaseUrl);
check("Supabase anon key", app.extra?.supabaseAnonKey);
check("RevenueCat Apple public key", app.extra?.revenueCatAppleKey);
check("RevenueCat Google public key", app.extra?.revenueCatGoogleKey);
check("Support contact", app.extra?.supportContact, (value) => Boolean(value) && !String(value).includes("REPLACE_WITH"));
check("Privacy policy URL", app.extra?.privacyPolicyUrl, (value) => Boolean(value) && !String(value).includes("REPLACE_WITH"));
check("Terms URL", app.extra?.termsUrl, (value) => Boolean(value) && !String(value).includes("REPLACE_WITH"));

if (app.version === "0.1.0") {
  blockers.push("App version must be bumped from 0.1.0 for production submission");
}
if (!Number.isInteger(app.android?.versionCode) || app.android.versionCode < 1) {
  blockers.push("Android versionCode must be a positive integer");
}
if (!app.ios?.buildNumber) {
  blockers.push("iOS buildNumber must be configured");
}

if (!subscription.includes("creamiai_premium_monthly") || !subscription.includes("creamiai_premium_yearly")) {
  blockers.push("Subscription product IDs must be canonicalized in src/domain/subscription.ts");
}
if (!envExample.includes("REVENUECAT_WEBHOOK_SIGNING_SECRET") || !envExample.includes("SUPABASE_SERVICE_ROLE_KEY")) {
  blockers.push(".env.example must document server-only production secrets");
}
if (!envExample.includes("EXPO_PUBLIC_APP_ENV")) {
  blockers.push(".env.example must document EXPO_PUBLIC_APP_ENV for production build guards");
}
if (!envConfig.includes("isProductionApp") || !envConfig.includes("EXPO_PUBLIC_APP_ENV")) {
  blockers.push("src/config/env.ts must expose a production app guard");
}
if (!aiClient.includes("isProductionApp()") || !aiClient.includes("requires the production AI proxy")) {
  blockers.push("AI generation must fail loudly in production instead of using local fallback providers");
}
if (!scanClient.includes("Smart Scanner requires the production scanner proxy") || !scanClient.includes("Recipe import requires the production import proxy")) {
  blockers.push("Scanner and recipe import must fail loudly in production instead of using local preview fallbacks");
}

const storeText = storeFiles
  .filter((file) => fs.existsSync(path.join(root, file)))
  .map((file) => fs.readFileSync(path.join(root, file), "utf8"))
  .join("\n");

if (!storeText.includes("CreamiAI does not collect") || !storeText.includes("payment card")) {
  blockers.push("Store metadata must disclose that CreamiAI does not collect payment card details");
}
if (!storeText.includes("$8/month")) {
  blockers.push("Store metadata must disclose $8/month Premium pricing");
}
if (!storeText.includes("Ninja Creami")) {
  blockers.push("Store metadata must clearly position recipes as Ninja Creami-compatible");
}

if (blockers.length) {
  console.error("CreamiAI production release is blocked:");
  for (const blocker of blockers) {
    console.error(`- ${blocker}`);
  }
  if (warnings.length) {
    console.warn("Warnings:");
    for (const warning of warnings) {
      console.warn(`- ${warning}`);
    }
  }
  process.exit(1);
}

console.log("CreamiAI production release blocker audit passed.");

function check(label, value, valid = (input) => Boolean(input)) {
  if (!valid(value)) {
    blockers.push(`${label} must be configured for production`);
  }
}
