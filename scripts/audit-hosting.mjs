import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const failures = [];
const config = readJson("vercel.json");
const pkg = readJson("package.json");
const exporter = read("scripts/export-release-web.mjs");

assert(config?.buildCommand === "npm run export:web:production", "Vercel must build the production Expo application");
assert(config?.outputDirectory === "dist", "Vercel must publish the sanitized production export");
const appRoutes = ["/Tabs/:path*", "/Onboarding", "/Premium", "/RecipeDetail"];
assert(Array.isArray(config?.rewrites) && appRoutes.every((source) => config.rewrites.some((rewrite) => rewrite.source === source && rewrite.destination === "/")), "Vercel must route every public app deep link to the canonical root document");
assert(Array.isArray(config?.headers) && config.headers.some((entry) => entry.headers?.some((header) => header.key === "X-Content-Type-Options" && header.value === "nosniff")), "Vercel must apply baseline browser security headers");
assert(Array.isArray(config?.headers) && config.headers.some((entry) => entry.headers?.some((header) => header.key === "Content-Security-Policy" && header.value.includes("object-src 'none'") && header.value.includes("frame-ancestors 'none'"))), "Vercel must apply a restrictive Content Security Policy");
assert(pkg?.scripts?.["export:web:production"]?.includes("export-release-web.mjs dist"), "package.json must expose the production web export");
assert(exporter.includes('EXPO_PUBLIC_OWNER_PREVIEW: "false"'), "Production export must disable owner preview");
assert(exporter.includes('EXPO_NO_DOTENV: "1"'), "Production export must not load local dotenv files");
assert(exporter.includes("OPENAI_API_KEY") && exporter.includes("delete env[key]"), "Production export must remove server-only secrets");

for (const file of ["docs/privacy.html", "docs/terms.html", "docs/support.html", "docs/legal.css"]) {
  assert(fs.existsSync(path.join(root, file)), `${file} must exist for production hosting`);
}
assert(exporter.includes('"legal.css"'), "Production export must include the legal-page stylesheet");

const launchPlan = read("docs/official-launch-plan.md");
assert(launchPlan.includes("https://creamiai-preview.vercel.app/"), "Official launch plan must include the live app URL");

if (failures.length) {
  console.error("CreamiAI hosting audit failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("CreamiAI hosting audit passed: real app export, SPA routing, legal pages, security headers, and release sanitization are configured.");

function read(relativePath) {
  const file = path.join(root, relativePath);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
}

function readJson(relativePath) {
  try {
    return JSON.parse(read(relativePath));
  } catch {
    return null;
  }
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}
