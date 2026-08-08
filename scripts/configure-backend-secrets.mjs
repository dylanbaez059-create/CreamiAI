import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sourcePath = path.join(root, ".env.local");
const targetPath = path.join(root, ".env.backend.local");
const source = parseEnv(fs.existsSync(sourcePath) ? fs.readFileSync(sourcePath, "utf8") : "");
const existing = parseEnv(fs.existsSync(targetPath) ? fs.readFileSync(targetPath, "utf8") : "");
if (!source.OPENAI_API_KEY && !existing.OPENAI_API_KEY && !source.NVIDIA_API_KEY && !existing.NVIDIA_API_KEY) {
  throw new Error("A server-side OpenAI or NVIDIA key is required before backend deployment");
}

const randomToken = () => crypto.randomBytes(36).toString("base64url");
const values = {
  ...(source.OPENAI_API_KEY || existing.OPENAI_API_KEY ? { OPENAI_API_KEY: source.OPENAI_API_KEY ?? existing.OPENAI_API_KEY } : {}),
  ...(source.NVIDIA_API_KEY || existing.NVIDIA_API_KEY ? { NVIDIA_API_KEY: source.NVIDIA_API_KEY ?? existing.NVIDIA_API_KEY } : {}),
  AI_PROVIDER: existing.AI_PROVIDER ?? "auto",
  APP_ALLOWED_ORIGIN: existing.APP_ALLOWED_ORIGIN ?? "https://creamiai-preview.vercel.app",
  MODERATION_ADMIN_TOKEN: existing.MODERATION_ADMIN_TOKEN ?? randomToken(),
  PREMIUM_ADMIN_TOKEN: existing.PREMIUM_ADMIN_TOKEN ?? randomToken(),
  REVENUECAT_WEBHOOK_AUTHORIZATION: existing.REVENUECAT_WEBHOOK_AUTHORIZATION ?? `Bearer ${randomToken()}`,
  REVENUECAT_WEBHOOK_SIGNING_SECRET: existing.REVENUECAT_WEBHOOK_SIGNING_SECRET ?? randomToken()
};

fs.writeFileSync(targetPath, Object.entries(values).map(([key, value]) => `${key}=${JSON.stringify(value)}`).join("\n") + "\n");
console.log("Prepared ignored server-only backend secrets without displaying their values.");

function parseEnv(text) {
  return Object.fromEntries(text.split(/\r?\n/).map((line) => line.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((match) => {
    const raw = match[2].trim();
    try { return [match[1], JSON.parse(raw)]; } catch { return [match[1], raw.replace(/^['"]|['"]$/g, "")]; }
  }));
}
