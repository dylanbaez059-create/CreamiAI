import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const app = JSON.parse(fs.readFileSync(path.join(root, "app.json"), "utf8")).expo;
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const setupPath = path.join(root, "docs/production-setup-template.json");
const setup = JSON.parse(fs.readFileSync(setupPath, "utf8")).creamiaiProductionSetup;

const checks = [];

required("Expo updates URL configured", app.updates?.url && !String(app.updates.url).includes("REPLACE_WITH"), "Run EAS project setup and put the real updates URL in app.json.");
required("App version is production-ready", app.version !== "0.1.0", "Keep app.json expo.version at a real launch version.");
required("Android package configured", app.android?.package === "app.creamiai.mobile", "Android package must stay app.creamiai.mobile for Play Console.");
required("iOS bundle configured", app.ios?.bundleIdentifier === "app.creamiai.mobile", "iOS bundle must stay app.creamiai.mobile for App Store Connect.");
required("Phone test script exists", pkg.scripts?.["start:phone"] === "expo start --lan", "Keep npm run start:phone for local device testing.");
required("Android APK script exists", Boolean(pkg.scripts?.["build:android:dev-apk"]), "Keep an Android APK build script for direct device installs.");

required("Supabase URL configured", valueReady(app.extra?.supabaseUrl), "Create Supabase project and add EXPO_PUBLIC_SUPABASE_URL/app.json extra.supabaseUrl.");
required("Supabase anon key configured", valueReady(app.extra?.supabaseAnonKey), "Add the Supabase anon key as a public Expo value.");
required("AI proxy URL configured", valueReady(app.extra?.aiProxyUrl), "Deploy ai-recipe and configure the proxy URL.");
required("Recipe import proxy URL configured", valueReady(app.extra?.recipeImportProxyUrl), "Deploy import-recipe-link and configure the proxy URL.");
required("Smart Scanner proxy URL configured", valueReady(app.extra?.smartScannerProxyUrl), "Deploy smart-scanner and configure OCR/barcode services.");
required("RevenueCat Apple key configured", valueReady(app.extra?.revenueCatAppleKey), "Create RevenueCat iOS app and add its public SDK key.");
required("RevenueCat Google key configured", valueReady(app.extra?.revenueCatGoogleKey), "Create RevenueCat Android app and add its public SDK key.");
required("App support contact configured", valueReady(app.extra?.supportContact), "Add the public support email or URL to app.json extra.supportContact.");
required("Privacy policy URL configured", valueReady(app.extra?.privacyPolicyUrl), "Add the public privacy policy URL to app.json extra.privacyPolicyUrl.");
required("Terms URL configured", valueReady(app.extra?.termsUrl), "Add the public terms URL to app.json extra.termsUrl.");

required("Supabase migrations applied", setup.supabase.databaseMigrationApplied, "Apply every SQL migration in supabase/migrations in filename order.");
for (const [provider, enabled] of Object.entries(setup.supabase.authProvidersEnabled)) {
  required(`Supabase auth provider enabled: ${provider}`, enabled, `Enable ${provider} auth and test redirects.`);
}
for (const [fn, deployed] of Object.entries(setup.supabase.edgeFunctionsDeployed)) {
  required(`Supabase Edge Function deployed: ${fn}`, deployed, `Run supabase functions deploy ${fn}.`);
}
required(
  "AI provider key configured",
  setup.supabase.serverSecretsSet.OPENAI_API_KEY || setup.supabase.serverSecretsSet.NVIDIA_API_KEY,
  "Set OPENAI_API_KEY or NVIDIA_API_KEY as a Supabase server secret. Set AI_PROVIDER=nvidia to force NVIDIA."
);
for (const [secret, configured] of Object.entries(setup.supabase.serverSecretsSet).filter(([secret]) => !["OPENAI_API_KEY", "NVIDIA_API_KEY"].includes(secret))) {
  required(`Server secret set: ${secret}`, configured, `Set ${secret} in Supabase secrets, never in the app bundle.`);
}

required("OCR provider configured", setup.proxies.ocrProviderConfigured, "Configure OCR for Smart Scanner.");
required("Barcode provider configured", setup.proxies.barcodeProviderConfigured, "Configure barcode lookup for Smart Scanner.");
required("RevenueCat entitlement id", setup.revenueCat.entitlementId === "premium", "RevenueCat entitlement must be premium.");
required("RevenueCat monthly product id", setup.revenueCat.monthlyProductId === "creamiai_premium_monthly", "Monthly product id must match app code.");
required("RevenueCat yearly product id", setup.revenueCat.yearlyProductId === "creamiai_premium_yearly", "Yearly product id must match app code.");
required("RevenueCat monthly price", setup.revenueCat.monthlyPriceUsd === 8, "Monthly Premium must be $8/month.");
required("RevenueCat sandbox purchases tested", setup.revenueCat.sandboxPurchasesTested, "Test monthly/yearly purchase in sandbox.");
required("RevenueCat restore tested", setup.revenueCat.restorePurchasesTested, "Test restore purchase in sandbox.");
required("RevenueCat webhook verified", setup.revenueCat.webhookEventsVerified, "Verify subscription_events and profile premium status updates.");

for (const [label, done] of Object.entries(setup.storeAccounts)) {
  required(`Store setup: ${label}`, valueReady(done), `Complete store setup item: ${label}.`);
}
for (const [label, done] of Object.entries(setup.deviceQa)) {
  required(`Device QA: ${label}`, done, `Complete device QA item: ${label}.`);
}

const failed = checks.filter((check) => !check.pass);
const passed = checks.length - failed.length;

console.log(`CreamiAI production doctor: ${passed}/${checks.length} checks passing.`);

if (failed.length) {
  console.log("\nStill needed before official release:");
  for (const check of failed) {
    console.log(`- ${check.name}: ${check.fix}`);
  }
  process.exit(1);
}

console.log("CreamiAI production doctor passed. Official release prerequisites are complete.");

function required(name, pass, fix) {
  checks.push({ name, pass: Boolean(pass), fix });
}

function valueReady(value) {
  if (typeof value === "boolean") {
    return value;
  }
  return Boolean(value) && !String(value).includes("REPLACE_WITH");
}
