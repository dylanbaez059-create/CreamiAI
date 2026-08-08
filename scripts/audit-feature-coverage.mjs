import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const files = listFiles(path.join(root, "src"))
  .filter((file) => file.endsWith(".ts") || file.endsWith(".tsx"))
  .concat(listFiles(path.join(root, "docs")).filter((file) => file.endsWith(".md")));
const text = files.map((file) => fs.readFileSync(file, "utf8")).join("\n").toLowerCase();

const requirements = [
  ["home recommendations", ["today's recommendation", "featured recipes", "original creamiai formulations", "highest protein"]],
  ["recipe database", ["ingredients", "nutrition", "spin plan", "tips and warnings"]],
  ["ai search and generation", ["ai recipe generator", "generate recipe", "secure ai proxy"]],
  ["smart fridge scanner", ["smart fridge", "scan confidence", "review scan"]],
  ["nutrition label safety", ["nutrition label", "scan confidence", "expiration-aware"]],
  ["nutrition coach and planner", ["nutrition coach", "weekly pint plan", "macro confidence"]],
  ["grocery mode", ["grocery", "aisle", "ingredients left"]],
  ["social features", ["community", "comments", "rate this pint"]],
  ["creator submissions", ["submit your recipe", "submit for review", "pending_review"]],
  ["premium monetization", ["premium", "trial availability", "revenuecat"]],
  ["settings and accessibility", ["large text", "reduced motion", "haptics"]],
  ["recipe lab personalization", ["spin history", "texture rescue", "ingredient amounts scale"]],
  ["privacy and trust", ["privacy", "data safety", "trustbadge"]]
  ,["analytics and kpis", ["analytics", "kpi", "privacy-safe"]]
];

const missing = [];

for (const [area, needles] of requirements) {
  const missingNeedles = needles.filter((needle) => !text.includes(needle));
  if (missingNeedles.length) {
    missing.push(`${area}: missing ${missingNeedles.join(", ")}`);
  }
}

if (missing.length) {
  console.error("CreamiAI feature coverage audit failed:");
  for (const item of missing) {
    console.error(`- ${item}`);
  }
  process.exit(1);
}

console.log("CreamiAI feature coverage audit passed.");

function listFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}
