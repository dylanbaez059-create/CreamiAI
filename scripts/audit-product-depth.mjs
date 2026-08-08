import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scalingUrl = new URL("../src/services/recipes/recipeScaling.ts", import.meta.url);
const { formatIngredientAmount, machineCapacityLabel } = await import(scalingUrl.href);
const { getTextureRescuePlan } = await import(new URL("../src/services/recipes/textureRescue.ts", import.meta.url).href);

assert.equal(formatIngredientAmount("300 ml", "standard", "metric"), "300 ml");
assert.equal(formatIngredientAmount("300 ml", "deluxe", "metric"), "450 ml");
assert.equal(formatIngredientAmount("300 ml", "standard", "imperial"), "10 fl oz");
assert.equal(formatIngredientAmount("180 g", "deluxe", "imperial"), "9.5 oz");
assert.equal(formatIngredientAmount("2 cookies", "deluxe", "metric"), "3 cookies");
assert.equal(formatIngredientAmount("1 pinch", "deluxe", "metric"), "1 1/2 pinches");
assert.equal(formatIngredientAmount("1 scoop", "deluxe", "metric"), "1 1/2 scoops");
assert.equal(formatIngredientAmount("1 1/2 scoops", "deluxe", "metric"), "2 1/4 scoops");
assert.equal(formatIngredientAmount("1 1/4 scoops", "deluxe", "metric"), "1 7/8 scoops");
assert.equal(machineCapacityLabel("standard"), "16 oz Standard pint");
assert.equal(machineCapacityLabel("deluxe"), "24 oz Deluxe tub");
assert.match(getTextureRescuePlan("powdery", "deluxe").steps[0], /1 1\/2 tablespoons/);
assert.match(getTextureRescuePlan("soft", "standard").caution, /adds heat/);

const detail = await readFile(path.join(root, "src/features/recipes/RecipeDetailScreen.tsx"), "utf8");
assert.doesNotMatch(detail, /Re-spun with a splash|Add quick comment|I made this and saved it/);
assert.match(detail, /addRecipeComment/);
assert.match(detail, /rateRecipe/);
assert.match(detail, /SpinLogCard/);

const grocery = await readFile(path.join(root, "src/features/grocery/GroceryScreen.tsx"), "utf8");
assert.match(grocery, /saveGroceryItems/);
assert.match(grocery, /accessibilityRole="checkbox"/);

const bundledCatalog = [
  await readFile(path.join(root, "src/data/recipes.ts"), "utf8"),
  await readFile(path.join(root, "src/data/originalRecipes.ts"), "utf8")
].join("\n");
assert.doesNotMatch(bundledCatalog, /Maya Lifts|Nora Plant Lab/, "Bundled recipes must not use invented creator identities");
assert.doesNotMatch(bundledCatalog, /rating:\s*[1-5]|saves:\s*[1-9]/, "Bundled recipes must not claim unverified community ratings or saves");
assert.match(bundledCatalog, /sourceType:\s*"creamiai_original"/, "Bundled recipes must disclose CreamiAI provenance");

console.log("Product-depth audit passed: scaling, honest catalog and social actions, spin logging, and grocery persistence are wired.");
