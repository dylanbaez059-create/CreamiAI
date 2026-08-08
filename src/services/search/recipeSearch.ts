import type { Recipe, RecipeTag } from "@/domain/recipe";
import type { RankedRecipe, RecipeSearchIntent } from "@/domain/search";

const tagPhrases: Array<[RecipeTag, string[]]> = [
  ["high protein", ["high protein", "protein", "muscle", "gain"]],
  ["low calorie", ["low calorie", "under", "cut", "cutting", "weight loss"]],
  ["dessert", ["dessert", "sweet", "oreo", "cookie", "chocolate"]],
  ["breakfast", ["breakfast", "morning"]],
  ["keto", ["keto", "low carb"]],
  ["vegan", ["vegan", "plant"]],
  ["kids", ["kids", "family"]],
  ["quick", ["quick", "fast"]],
  ["holiday", ["holiday", "seasonal"]],
  ["bulking", ["bulk", "bulking", "calorie"]],
  ["cutting", ["cut", "cutting", "lean"]]
];

export function parseRecipeSearchIntent(query: string): RecipeSearchIntent {
  const lower = query.toLowerCase();
  const maxCalories = firstNumberBefore(lower, ["cal", "calories"]) ?? caloriesAfterLimit(lower);
  const minProtein = firstNumberBefore(lower, ["g protein", "grams protein", "protein"]);
  const ingredients = extractIngredients(lower);
  const maxPrepMinutes = numberBeforeOrAfter(lower, ["minutes", "minute", "mins", "min"]);
  const difficulty = lower.includes("advanced") ? "Advanced" : lower.includes("medium") || lower.includes("moderate") ? "Medium" : lower.includes("easy") || lower.includes("beginner") ? "Easy" : undefined;
  const tags = tagPhrases.filter(([, phrases]) => phrases.some((phrase) => lower.includes(phrase))).map(([tag]) => tag);
  const texture = lower.includes("creamy") || lower.includes("creaminess") ? "creamy" : lower.includes("sweet") ? "sweet" : undefined;

  return {
    query,
    maxCalories,
    minProtein,
    maxPrepMinutes,
    difficulty,
    ingredients,
    tags: Array.from(new Set(tags)),
    texture
  };
}

export function rankRecipes(recipes: Recipe[], query: string): RankedRecipe[] {
  const intent = parseRecipeSearchIntent(query);
  const normalizedQuery = query.trim().toLowerCase();

  return recipes
    .map((recipe) => {
      const reasons: string[] = [];
      let score = 0;
      const haystack = `${recipe.title} ${recipe.creator} ${recipe.tags.join(" ")} ${recipe.ingredients.map((item) => item.name).join(" ")}`.toLowerCase();

      if (!normalizedQuery || haystack.includes(normalizedQuery)) {
        score += normalizedQuery ? 20 : 4;
      }

      if (intent.maxCalories && recipe.nutrition.calories <= intent.maxCalories) {
        score += 28;
        reasons.push(`under ${intent.maxCalories} calories`);
      }

      if (intent.minProtein && recipe.nutrition.protein >= intent.minProtein) {
        score += 30;
        reasons.push(`${recipe.nutrition.protein}g protein`);
      }

      if (intent.maxPrepMinutes && recipe.prepMinutes <= intent.maxPrepMinutes) {
        score += 18;
        reasons.push(`${recipe.prepMinutes} minute prep`);
      }

      if (intent.difficulty && recipe.difficulty === intent.difficulty) {
        score += 14;
        reasons.push(`${recipe.difficulty.toLowerCase()} difficulty`);
      }

      for (const tag of intent.tags) {
        if (recipe.tags.includes(tag)) {
          score += 12;
          reasons.push(tag);
        }
      }

      for (const ingredient of intent.ingredients) {
        if (recipe.ingredients.some((item) => item.name.toLowerCase().includes(ingredient))) {
          score += 16;
          reasons.push(`uses ${ingredient}`);
        }
      }

      if (intent.texture === "creamy" && recipe.creaminessScore >= 85) {
        score += 10;
        reasons.push("high creaminess");
      }

      if (intent.texture === "sweet" && recipe.sweetnessScore >= 70) {
        score += 10;
        reasons.push("sweet profile");
      }

      score += recipe.rating;

      return { recipe, score, reasons: Array.from(new Set(reasons)).slice(0, 3) };
    })
    .filter((result) => {
      if (!normalizedQuery) return true;
      if (intent.maxCalories && result.recipe.nutrition.calories > intent.maxCalories) return false;
      if (intent.minProtein && result.recipe.nutrition.protein < intent.minProtein) return false;
      if (intent.maxPrepMinutes && result.recipe.prepMinutes > intent.maxPrepMinutes) return false;
      if (intent.difficulty && result.recipe.difficulty !== intent.difficulty) return false;
      if (intent.ingredients.length && !intent.ingredients.every((ingredient) => result.recipe.ingredients.some((item) => item.name.toLowerCase().includes(ingredient)))) return false;
      return result.score > recipeBaseScore(result.recipe);
    })
    .sort((a, b) => b.score - a.score);
}

function recipeBaseScore(recipe: Recipe) {
  return recipe.rating;
}

function firstNumberBefore(text: string, markers: string[]) {
  for (const marker of markers) {
    const match = text.match(new RegExp(`(\\d+)\\s*${escapeRegExp(marker)}`));
    if (match?.[1]) {
      return Number(match[1]);
    }
  }
  return undefined;
}

function numberAfter(text: string, markers: string[]) {
  for (const marker of markers) {
    const match = text.match(new RegExp(`${escapeRegExp(marker)}\\s*(\\d+)`));
    if (match?.[1]) {
      return Number(match[1]);
    }
  }
  return undefined;
}

function extractIngredients(text: string) {
  const ingredients: Array<[string, RegExp]> = [
    ["strawberr", /strawberr(?:y|ies)/],
    ["blueberr", /blueberr(?:y|ies)/],
    ["raspberr", /raspberr(?:y|ies)/],
    ["peach", /peach(?:es)?/],
    ["pumpkin", /pumpkin/],
    ["banana", /bananas?/],
    ["mango", /mango(?:es)?/],
    ["oreo", /oreos?/],
    ["chocolate", /chocolate|cocoa|brownie/],
    ["peanut", /peanut butter|peanuts?/],
    ["yogurt", /yogurt/],
    ["cottage cheese", /cottage cheese/],
    ["cream cheese", /cream cheese/],
    ["protein", /protein powder/],
    ["milk", /\bmilk\b/],
    ["cold brew", /coffee|cold brew|espresso/],
    ["lemon", /lemons?/],
    ["lime", /limes?/],
    ["mint", /mint|peppermint/]
  ];
  return ingredients.filter(([, pattern]) => pattern.test(text)).map(([ingredient]) => ingredient);
}

function numberBeforeOrAfter(text: string, markers: string[]) {
  return firstNumberBefore(text, markers) ?? numberAfter(text, ["under", "within", "less than", "max"]);
}

function caloriesAfterLimit(text: string) {
  const match = text.match(/(?:under|below|less than|at most|max(?:imum)?)\s*(\d+)/);
  if (!match?.[1]) return undefined;
  const tail = text.slice((match.index ?? 0) + match[0].length).trimStart();
  return /^(?:minutes?|mins?)/.test(tail) ? undefined : Number(match[1]);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
