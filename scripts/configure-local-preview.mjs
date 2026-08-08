import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");
const updates = {
  EXPO_PUBLIC_AI_PROXY_URL: "http://127.0.0.1:8787/ai-recipe",
  EXPO_PUBLIC_OWNER_PREVIEW: "true"
};

let contents = "";
try {
  contents = await readFile(envPath, "utf8");
} catch (error) {
  if (error?.code !== "ENOENT") {
    throw error;
  }
}

const lines = contents.split(/\r?\n/).filter(Boolean);
for (const [key, value] of Object.entries(updates)) {
  const index = lines.findIndex((line) => line.startsWith(`${key}=`));
  const next = `${key}=${value}`;
  if (index >= 0) {
    lines[index] = next;
  } else {
    lines.push(next);
  }
}

await writeFile(envPath, `${lines.join("\n")}\n`, { encoding: "utf8", mode: 0o600 });
console.log(`Configured ${Object.keys(updates).length} local preview settings without displaying secrets.`);
