import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dryRun = process.argv.includes("--dry-run");
const appPath = path.join(root, "app.json");
const setupPath = path.join(root, "docs/production-setup-template.json");
const appFile = JSON.parse(fs.readFileSync(appPath, "utf8"));
const setup = JSON.parse(fs.readFileSync(setupPath, "utf8")).creamiaiProductionSetup;
const app = appFile.expo;

const failures = [];
const changes = [];

const mappings = [
  ["updates.url", setup.expo.updatesUrl],
  ["owner", setup.expo.owner],
  ["android.package", setup.expo.androidPackage],
  ["ios.bundleIdentifier", setup.expo.iosBundleIdentifier],
  ["extra.appEnv", "production"],
  ["extra.aiProxyUrl", setup.proxies.aiProxyUrl],
  ["extra.recipeImportProxyUrl", setup.proxies.recipeImportProxyUrl],
  ["extra.smartScannerProxyUrl", setup.proxies.smartScannerProxyUrl],
  ["extra.supabaseUrl", setup.supabase.projectUrl],
  ["extra.supabaseAnonKey", setup.supabase.anonKey],
  ["extra.revenueCatAppleKey", setup.revenueCat.applePublicSdkKey],
  ["extra.revenueCatGoogleKey", setup.revenueCat.googlePublicSdkKey],
  ["extra.supportContact", setup.storeAccounts.supportUrlOrEmail],
  ["extra.privacyPolicyUrl", setup.storeAccounts.privacyPolicyUrl],
  ["extra.termsUrl", setup.storeAccounts.termsUrl]
];

for (const [keyPath, value] of mappings) {
  if (!valueReady(value)) {
    failures.push(`${keyPath} cannot be applied because the setup template still contains an empty or REPLACE_WITH value`);
    continue;
  }
  const current = getPath(app, keyPath);
  if (current !== value) {
    changes.push({ keyPath, before: current, after: value });
    setPath(app, keyPath, value);
  }
}

if (failures.length) {
  console.error("CreamiAI production public config was not applied:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

if (!changes.length) {
  console.log("CreamiAI production public config is already up to date.");
  process.exit(0);
}

console.log(`CreamiAI production public config ${dryRun ? "dry run" : "update"}:`);
for (const change of changes) {
  console.log(`- ${change.keyPath}: ${redact(change.before)} -> ${redact(change.after)}`);
}

if (dryRun) {
  console.log("Dry run only. Re-run without --dry-run to update app.json.");
  process.exit(0);
}

fs.writeFileSync(appPath, `${JSON.stringify(appFile, null, 2)}\n`);
console.log("Updated app.json with public production values. Server secrets were not read or written.");

function valueReady(value) {
  return Boolean(value) && !String(value).includes("REPLACE_WITH");
}

function getPath(target, keyPath) {
  return keyPath.split(".").reduce((value, key) => value?.[key], target);
}

function setPath(target, keyPath, value) {
  const keys = keyPath.split(".");
  const last = keys.pop();
  let cursor = target;
  for (const key of keys) {
    cursor[key] ??= {};
    cursor = cursor[key];
  }
  cursor[last] = value;
}

function redact(value) {
  if (!value) {
    return "(empty)";
  }
  const text = String(value);
  if (text.length <= 18 || text.startsWith("https://u.expo.dev/")) {
    return text;
  }
  return `${text.slice(0, 8)}...${text.slice(-4)}`;
}
