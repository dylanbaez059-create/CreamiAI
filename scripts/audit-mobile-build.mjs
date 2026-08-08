import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const failures = [];
const app = JSON.parse(fs.readFileSync(path.join(root, "app.json"), "utf8")).expo;
const eas = JSON.parse(fs.readFileSync(path.join(root, "eas.json"), "utf8"));

assert(app.name === "CreamiAI", "Expo app name must be CreamiAI");
assert(app.slug === "creami-ai", "Expo slug must be creami-ai");
assert(app.scheme === "creamiai", "App scheme must support auth and deep-link returns");
assert(app.orientation === "portrait", "Mobile app should be locked to portrait for this product");
assert(app.userInterfaceStyle === "automatic", "App should support automatic light/dark mode");
assert(Boolean(app.runtimeVersion), "runtimeVersion must be configured for OTA update safety");
assert(Boolean(app.icon) && Boolean(app.splash?.image), "App icon and splash must be configured");

assert(app.ios?.bundleIdentifier === "app.creamiai.mobile", "iOS bundle identifier must be app.creamiai.mobile");
assert(Boolean(app.ios?.buildNumber), "iOS build number must be configured");
assert(app.ios?.usesAppleSignIn === true, "iOS must declare Sign in with Apple support");
assert(app.ios?.infoPlist?.NSCameraUsageDescription?.includes("scans ingredients"), "iOS camera permission copy must explain scanner use");

assert(app.android?.package === "app.creamiai.mobile", "Android package must be app.creamiai.mobile");
assert(Number.isInteger(app.android?.versionCode), "Android versionCode must be an integer");
assert(app.android?.permissions?.includes("CAMERA"), "Android camera permission must be declared");
assert(app.android?.permissions?.includes("POST_NOTIFICATIONS"), "Android notification permission must be declared");
assert(Boolean(app.android?.adaptiveIcon?.foregroundImage), "Android adaptive icon must be configured");
assert(Array.isArray(app.android?.intentFilters) && app.android.intentFilters.length > 0, "Android deep-link intent filter must be configured");

assert(Boolean(eas.build?.development?.developmentClient), "EAS development build must create a development client");
assert(eas.build?.development?.android?.buildType === "apk", "EAS development Android build should produce an APK for direct phone testing");
assert(eas.build?.preview?.distribution === "internal", "EAS preview profile must support internal tester installs");
assert(eas.build?.production?.channel === "production", "EAS production build must use the production channel");
assert(eas.build?.production?.autoIncrement === true, "EAS production builds should auto-increment store build numbers");
assert(Boolean(eas.submit?.production?.android), "EAS Android submit profile must exist");
assert(Boolean(eas.submit?.production?.ios), "EAS iOS submit profile must exist");

if (failures.length) {
  console.error("CreamiAI mobile build audit failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("CreamiAI mobile build audit passed.");

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}
