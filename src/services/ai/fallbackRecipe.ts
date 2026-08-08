import type { GeneratedCreamiRecipe, RecipeGenerationRequest } from "@/domain/ai";

export function buildFallbackRecipe(request: RecipeGenerationRequest): GeneratedCreamiRecipe {
  const owned = request.availableIngredients.filter((ingredient) => ingredient.owned !== false);
  const requestedProtein = request.targetProtein ?? (request.goal === "Muscle gain" || request.goal === "Bulking" ? 48 : 32);
  const calories = request.maxCalories ? Math.min(request.maxCalories, 320) : requestedProtein > 45 ? 390 : 285;
  const pantryProteinEstimate = owned.some((ingredient) => /protein powder/i.test(ingredient.name)) ? 52 : 32;
  const protein = Math.min(requestedProtein, pantryProteinEstimate, Math.max(10, Math.floor((calories - 80) / 4)));
  const fat = calories >= 220 ? 4 : 3;
  const carbs = Math.max(0, Math.floor((calories - protein * 4 - fat * 9) / 4));
  const flavor = fallbackFlavor(request.prompt);
  const hasPuddingMix = owned.some((ingredient) => /pudding mix/i.test(ingredient.name));

  return {
    title: flavor.title,
    ingredients: owned.length
      ? owned.slice(0, 5)
      : [
          { name: "Milk of choice", amount: "300 ml" },
          { name: "Vanilla protein powder", amount: "1 scoop" },
          { name: "Greek yogurt", amount: "80 g" },
          { name: "Pudding mix", amount: "8 g" }
        ],
    nutrition: {
      calories,
      protein,
      carbs,
      fat,
      sugar: Math.min(9, carbs),
      fiber: Math.min(3, carbs)
    },
    tasteEstimate: flavor.tasteEstimate,
    creaminessScore: 88,
    sweetnessScore: 64,
    difficulty: "Easy",
    freezeInstructions: "Blend until smooth, pour to the max fill line, and freeze level for 24 hours.",
    spinInstructions: "Spin on Lite Ice Cream, scrape down the sides, then re-spin once.",
    respinRecommendation: "Add 1 to 2 tablespoons milk before re-spin if the first pass looks crumbly.",
    substitutions: ["Use cottage cheese for a thicker cheesecake texture.", "Use powdered peanut butter for a lower-fat nutty version."],
    shoppingList: hasPuddingMix ? [] : [{ name: "Sugar-free pudding mix", amount: "1 box" }],
    steps: [
      "Blend base ingredients for 30 seconds.",
      "Freeze level for 24 hours.",
      "Spin on Lite Ice Cream.",
      "Re-spin with a splash of milk until glossy.",
      ...(flavor.mixInStep ? [flavor.mixInStep] : [])
    ],
    constraintNotice: requestedProtein > protein
      ? `This offline draft estimates ${protein}g protein from the available pantry. Add or scan exact ingredient labels before relying on a higher target.`
      : undefined
  };
}

function fallbackFlavor(prompt: string) {
  if (/oreo|cookies?\s*(?:and|&|'n)\s*cream/i.test(prompt)) {
    return {
      title: "Cookies & Cream Protein Pint",
      tasteEstimate: "Vanilla protein ice cream with chocolate cookie pieces and a creamy frozen-yogurt finish.",
      mixInStep: "Create a small well, add crushed sandwich cookies, and run the Mix-In program once."
    };
  }
  if (/chocolate|cocoa|brownie/i.test(prompt)) {
    return {
      title: "Chocolate Protein Pint",
      tasteEstimate: "Deep cocoa flavor with a smooth, lightly tangy protein base.",
      mixInStep: "Use the Mix-In program once for chocolate chips or brownie pieces, if requested."
    };
  }
  if (/strawberr|berry/i.test(prompt)) {
    return {
      title: "Strawberry Protein Pint",
      tasteEstimate: "Bright strawberry flavor with a creamy frozen-yogurt finish.",
      mixInStep: "Use the Mix-In program once for small frozen strawberry pieces, if requested."
    };
  }
  if (/banana/i.test(prompt)) {
    return {
      title: "Banana Protein Pint",
      tasteEstimate: "Ripe banana flavor with a thick, naturally creamy texture.",
      mixInStep: undefined
    };
  }
  return {
    title: "Vanilla Protein Pint",
    tasteEstimate: "Creamy vanilla base with a lightly tangy frozen-yogurt finish.",
    mixInStep: undefined
  };
}
