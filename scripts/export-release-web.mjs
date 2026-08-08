import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = process.argv[2] ?? "desktop/app/dist";
if (!["desktop/app/dist", "dist"].includes(outputDir.replaceAll("\\", "/"))) {
  throw new Error("Release web export target is not allowed");
}
const env = { ...process.env };
for (const key of ["OPENAI_API_KEY", "NVIDIA_API_KEY", "SUPABASE_SERVICE_ROLE_KEY", "REVENUECAT_WEBHOOK_AUTHORIZATION", "REVENUECAT_WEBHOOK_SIGNING_SECRET", "PREMIUM_ADMIN_TOKEN", "MODERATION_ADMIN_TOKEN", "VERCEL_OIDC_TOKEN"] ) {
  delete env[key];
}
Object.assign(env, {
  APP_ENV: "production",
  EXPO_PUBLIC_APP_ENV: "production",
  EXPO_PUBLIC_OWNER_PREVIEW: "false",
  EXPO_NO_DOTENV: "1",
  CI: "1"
});

const expoCli = path.join(root, "node_modules", "expo", "bin", "cli");
const result = spawnSync(process.execPath, [expoCli, "export", "--platform", "web", "--output-dir", outputDir, "--clear"], {
  cwd: root,
  env,
  stdio: "inherit",
  shell: false
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

const legalDir = path.join(root, outputDir, "docs");
fs.mkdirSync(legalDir, { recursive: true });
for (const file of ["privacy.html", "terms.html", "support.html", "legal.css"]) {
  fs.copyFileSync(path.join(root, "docs", file), path.join(legalDir, file));
}
