import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const scanTargets = [
  ".env.example",
  ".github",
  "app.json",
  "docs",
  "package.json",
  "README.md",
  "scripts",
  "src",
  "store",
  "supabase"
];

const secretPatterns = [
  { name: "OpenAI project key", pattern: /sk-proj-[A-Za-z0-9_-]{20,}/g },
  { name: "OpenAI secret key", pattern: /sk-[A-Za-z0-9]{20,}/g },
  { name: "NVIDIA API key", pattern: /nvapi-[A-Za-z0-9_-]{20,}/g },
  { name: "private key block", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: "mojibake artifact", pattern: /[\u00c2\u00e2]/g }
];

const unsafeAnalyticsPatterns = [
  { name: "raw prompt analytics", pattern: /trackEvent\([^)]*prompt/gs },
  { name: "raw source URL analytics", pattern: /trackEvent\([^)]*sourceUrl/gs },
  { name: "raw barcode analytics", pattern: /trackEvent\([^)]*barcode/gs }
];

const failures = [];
const textExtensions = new Set([".cjs", ".css", ".html", ".js", ".json", ".md", ".mjs", ".sql", ".ts", ".tsx", ".txt", ".yml", ".yaml"]);

for (const file of listScanFiles()) {
  const text = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file);

  for (const check of secretPatterns) {
    check.pattern.lastIndex = 0;
    if (check.pattern.test(text)) {
      failures.push(`${relative}: contains ${check.name}`);
    }
  }

  if (relative.startsWith(`src${path.sep}`)) {
    for (const check of unsafeAnalyticsPatterns) {
      check.pattern.lastIndex = 0;
      if (check.pattern.test(text)) {
        failures.push(`${relative}: contains ${check.name}`);
      }
    }
  }
}

if (failures.length) {
  console.error("CreamiAI security audit failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log("CreamiAI security audit passed.");

function listScanFiles() {
  return scanTargets.flatMap((target) => {
    const fullPath = path.join(root, target);
    if (!fs.existsSync(fullPath)) {
      return [];
    }

    const stat = fs.statSync(fullPath);
    return stat.isDirectory() ? listFiles(fullPath) : [fullPath];
  }).filter((file) => {
    const relative = path.relative(root, file);
    return textExtensions.has(path.extname(file).toLowerCase())
      && !relative.includes(`${path.sep}node_modules${path.sep}`)
      && !relative.includes(`${path.sep}.git${path.sep}`);
  });
}

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}
