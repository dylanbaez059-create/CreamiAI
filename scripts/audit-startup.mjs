import fs from "node:fs";

const failures = [];
const app = fs.readFileSync("App.tsx", "utf8");
const appConfig = JSON.parse(fs.readFileSync("app.json", "utf8")).expo;
const packageConfig = JSON.parse(fs.readFileSync("package.json", "utf8"));
const onboarding = fs.readFileSync("src/features/onboarding/OnboardingScreen.tsx", "utf8");

assert(packageConfig.dependencies.expo?.startsWith("~54."), "Expo must remain on the verified SDK 54 release line");
assert(appConfig.plugins.includes("expo-font"), "Expo font plugin must be configured for native builds");
assert(app.includes("startupFallback") && app.includes("setTimeout"), "Startup must escape a stalled onboarding-storage read");
assert(app.includes("ExecutionEnvironment.StoreClient"), "Expo Go startup must avoid loading unsupported notification modules");
assert(app.includes("setInitialRoute(\"Onboarding\")"), "Startup fallback must route first-time users to onboarding");
assert(onboarding.includes("disabled={finishing}"), "Onboarding completion must prevent duplicate submissions");
assert(onboarding.includes("could not save your setup"), "Onboarding completion must show a recoverable persistence error");
assert(!onboarding.includes('useState("Isabella")'), "Onboarding must not ship with a prefilled personal name");

if (failures.length) {
  console.error("CreamiAI startup audit failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("CreamiAI startup audit passed.");

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}
