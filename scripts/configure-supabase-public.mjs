import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const projectRef = process.argv[2];
if (!/^[a-z0-9]{20}$/.test(projectRef ?? "")) {
  throw new Error("Usage: node scripts/configure-supabase-public.mjs <project-ref>");
}

const root = process.cwd();
const raw = execFileSync(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", `npx.cmd --yes supabase@latest projects api-keys --project-ref ${projectRef} --output json --agent no`], {
  cwd: root,
  encoding: "utf8",
  stdio: ["ignore", "pipe", "ignore"]
});
const keys = JSON.parse(raw);
const publishable = keys.find((key) => key.type === "publishable" && key.name === "default")?.api_key
  ?? keys.find((key) => key.name === "anon")?.api_key;
if (!publishable) throw new Error("No Supabase publishable key was found");

const projectUrl = `https://${projectRef}.supabase.co`;
const functionUrl = (name) => `${projectUrl}/functions/v1/${name}`;
const setupPath = path.join(root, "docs", "production-setup-template.json");
const setupFile = JSON.parse(fs.readFileSync(setupPath, "utf8"));
const setup = setupFile.creamiaiProductionSetup;
setup.supabase.projectUrl = projectUrl;
setup.supabase.anonKey = publishable;
setup.proxies.aiProxyUrl = functionUrl("ai-recipe");
setup.proxies.recipeImportProxyUrl = functionUrl("import-recipe-link");
setup.proxies.smartScannerProxyUrl = functionUrl("smart-scanner");
fs.writeFileSync(setupPath, `${JSON.stringify(setupFile, null, 2)}\n`);

const appPath = path.join(root, "app.json");
const appFile = JSON.parse(fs.readFileSync(appPath, "utf8"));
appFile.expo.extra.supabaseUrl = projectUrl;
appFile.expo.extra.supabaseAnonKey = publishable;
appFile.expo.extra.aiProxyUrl = functionUrl("ai-recipe");
appFile.expo.extra.recipeImportProxyUrl = functionUrl("import-recipe-link");
appFile.expo.extra.smartScannerProxyUrl = functionUrl("smart-scanner");
fs.writeFileSync(appPath, `${JSON.stringify(appFile, null, 2)}\n`);

const envPath = path.join(root, ".env.local");
let envText = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
for (const [name, value] of [
  ["EXPO_PUBLIC_SUPABASE_URL", projectUrl],
  ["EXPO_PUBLIC_SUPABASE_ANON_KEY", publishable],
  ["EXPO_PUBLIC_AI_PROXY_URL", functionUrl("ai-recipe")],
  ["EXPO_PUBLIC_RECIPE_IMPORT_PROXY_URL", functionUrl("import-recipe-link")],
  ["EXPO_PUBLIC_SMART_SCANNER_PROXY_URL", functionUrl("smart-scanner")]
]) {
  const line = `${name}=${value}`;
  const pattern = new RegExp(`^${name}=.*$`, "m");
  envText = pattern.test(envText) ? envText.replace(pattern, line) : `${envText.trimEnd()}\n${line}\n`;
}
fs.writeFileSync(envPath, envText);
console.log("Configured CreamiAI with the linked Supabase URL, publishable key, and Edge Function URLs.");
