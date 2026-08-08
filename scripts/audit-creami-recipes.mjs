import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const recipeFile = fs.readFileSync(path.join(root, "src/data/recipes.ts"), "utf8");
const originalRecipeFile = fs.readFileSync(path.join(root, "src/data/originalRecipes.ts"), "utf8");
const trendRecipeFile = fs.readFileSync(path.join(root, "src/data/trendInspiredRecipes.ts"), "utf8");
const detailedInstructionFile = fs.readFileSync(path.join(root, "src/services/recipes/detailedInstructions.ts"), "utf8");
const fallbackFile = fs.readFileSync(path.join(root, "src/services/ai/fallbackRecipe.ts"), "utf8");
const importFile = fs.readFileSync(path.join(root, "src/services/storage/importedRecipes.ts"), "utf8");

const failures = [];

for (const block of recipeBlocks(recipeFile)) {
  const id = matchString(block, "id") ?? "unknown recipe";
  const title = matchString(block, "title") ?? id;
  const spinCycle = matchString(block, "spinCycle") ?? "";
  const steps = matchArray(block, "steps");
  const tips = matchArray(block, "tips");
  const warnings = matchArray(block, "warnings");
  checkCreamiText(title, [spinCycle, ...steps, ...tips, ...warnings].join(" "), steps.length);
}

const recipeSources = [recipeFile.slice(0, recipeFile.indexOf("export const grocerySeed")), originalRecipeFile, trendRecipeFile];
const recipeIds = recipeSources.flatMap((source) => Array.from(source.matchAll(/\bid:\s*"([^"]+)"/g), (match) => match[1]));
if (recipeIds.length < 30) {
  failures.push(`catalog needs at least 30 complete original recipes; found ${recipeIds.length}`);
}
if (new Set(recipeIds).size !== recipeIds.length) {
  failures.push("catalog contains duplicate recipe ids");
}

const detailedPhases = ["Measure before blending", "Fill and freeze level", "Inspect the frozen pint", "Run the first cycle", "Diagnose before re-spinning", "Serve and store"];
for (const phase of detailedPhases) {
  if (!detailedInstructionFile.includes(phase)) {
    failures.push(`detailed instructions are missing the ${phase} phase`);
  }
}
if (!detailedInstructionFile.includes("settings.machineModel") && !fs.readFileSync(path.join(root, "src/features/recipes/CookingMode.tsx"), "utf8").includes("settings.machineModel")) {
  failures.push("detailed instructions must scale for the selected Creami model");
}

const trendSeeds = Array.from(trendRecipeFile.matchAll(/makeRecipe\(\{([\s\S]*?)\n  \}\)/g), (match) => match[1]);
if (trendSeeds.length < 18) {
  failures.push(`trend-informed collection needs at least 18 original formulations; found ${trendSeeds.length}`);
}
for (const seed of trendSeeds) {
  const title = matchString(seed, "title") ?? "unknown trend recipe";
  for (const field of ["ingredients", "baseStep", "finishStep", "tips", "alternatives", "tags", "creaminessScore", "sweetnessScore"]) {
    if (!new RegExp(`\\b${field}:`).test(seed)) failures.push(`${title} is missing ${field}`);
  }
  const macroMatch = seed.match(/nutrition:\s*macros\((\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+)\)/);
  if (!macroMatch) {
    failures.push(`${title} is missing structured macro estimates`);
    continue;
  }
  const [protein, carbs, fat, sugar, fiber] = macroMatch.slice(1).map(Number);
  const calories = protein * 4 + carbs * 4 + fat * 9;
  if (calories < 120 || calories > 700 || sugar > carbs || fiber > carbs) {
    failures.push(`${title} has implausible macro arithmetic`);
  }
}

checkGeneratedTemplate("AI fallback recipe", fallbackFile);
checkGeneratedTemplate("Imported recipe conversion", importFile);

if (failures.length) {
  console.error("CreamiAI recipe instruction audit failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log(`CreamiAI Ninja Creami recipe instruction audit passed for ${recipeIds.length} original recipes and ${trendSeeds.length} trend-informed formulations.`);

function recipeBlocks(source) {
  const arrayStart = source.indexOf("export const recipes");
  const groceryStart = source.indexOf("export const grocerySeed");
  const body = source.slice(arrayStart, groceryStart);
  return Array.from(body.matchAll(/\n  \{([\s\S]*?)\n  \}/g)).map((match) => match[1]);
}

function matchString(block, key) {
  return block.match(new RegExp(`${key}:\\s*"([^"]+)"`))?.[1];
}

function matchArray(block, key) {
  const match = block.match(new RegExp(`${key}:\\s*\\[([\\s\\S]*?)\\]`));
  if (!match) {
    return [];
  }
  return Array.from(match[1].matchAll(/"([^"]+)"/g)).map((item) => item[1]);
}

function checkGeneratedTemplate(label, source) {
  const dynamicStepNormalizer = source.includes("normalizeImportedCreamiSteps");
  checkCreamiText(label, source, dynamicStepNormalizer ? 4 : countStringArrayItems(source, "steps"));
}

function countStringArrayItems(source, key) {
  const match = source.match(new RegExp(`${key}:\\s*\\[([\\s\\S]*?)\\]`));
  if (!match) {
    return 0;
  }
  return Array.from(match[1].matchAll(/"([^"]+)"/g)).length;
}

function checkCreamiText(title, text, stepCount) {
  if (stepCount < 3) {
    failures.push(`${title} needs at least 3 step-by-step instructions`);
  }
  if (!/\bfreeze|frozen\b/i.test(text)) {
    failures.push(`${title} is missing freeze language`);
  }
  if (!/\bspin|lite ice cream|sorbet|ice cream\b/i.test(text)) {
    failures.push(`${title} is missing spin language`);
  }
  if (!/\bre-?spin|mix-?in|scrape\b/i.test(text)) {
    failures.push(`${title} is missing re-spin, scrape, or Mix-In guidance`);
  }
}
