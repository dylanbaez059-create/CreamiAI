import type { Recipe } from "@/domain/recipe";

const chocolateImage = "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1200&q=80";
const fruitImage = "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=1200&q=80";
const breakfastImage = "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80";
const dessertImage = "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1200&q=80";

const sourceNote = "Original CreamiAI formulation reviewed for Ninja Creami freeze, spin, re-spin, max-fill, and macro-estimate completeness. Nutrition remains an estimate until ingredients are verified from their labels.";

export const originalRecipes: Recipe[] = [
  {
    id: "chocolate-brownie-batter",
    title: "Chocolate Brownie Batter",
    creator: "CreamiAI Kitchen",
    image: chocolateImage,
    gallery: [chocolateImage, dessertImage],
    prepMinutes: 9,
    freezeHours: 24,
    spinCycle: "Lite Ice Cream, then re-spin with 1 tbsp milk",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 348, protein: 45, carbs: 30, fat: 5, sugar: 9, fiber: 5 },
    ingredients: [
      { name: "Chocolate milk", amount: "280 ml" },
      { name: "Chocolate protein powder", amount: "1 scoop" },
      { name: "Cocoa powder", amount: "8 g" },
      { name: "Nonfat Greek yogurt", amount: "70 g" },
      { name: "Brownie pieces", amount: "15 g" }
    ],
    steps: [
      "Blend the milk, protein powder, cocoa, and yogurt until no dry pockets remain.",
      "Pour into a Ninja Creami pint below the max fill line and freeze level for 24 hours.",
      "Run Lite Ice Cream once, scrape the sides, and inspect the center for powdery spots.",
      "Add 1 tablespoon milk and re-spin once until glossy.",
      "Make a well, add brownie pieces, and run Mix-In once."
    ],
    tips: ["Bloom cocoa in one spoonful of warm milk for deeper flavor.", "A pinch of salt makes the chocolate taste fuller."],
    warnings: ["Keep all ingredients below the max fill line.", "Add brownie pieces only after the first spin."],
    alternatives: ["Use chocolate cookie pieces instead of brownie.", "Use Dutch-process cocoa for a darker flavor."],
    tags: ["high protein", "dessert"],
    creaminessScore: 93,
    sweetnessScore: 74,
    sourceType: "creamiai_original",
    sourceNote
  },
  {
    id: "lemon-cheesecake-light",
    title: "Lemon Cheesecake Light",
    creator: "CreamiAI Kitchen",
    image: fruitImage,
    gallery: [fruitImage, dessertImage],
    prepMinutes: 8,
    freezeHours: 24,
    spinCycle: "Frozen Yogurt, then re-spin with 1 tbsp yogurt",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 270, protein: 36, carbs: 24, fat: 3, sugar: 10, fiber: 1 },
    ingredients: [
      { name: "Skim milk", amount: "240 ml" },
      { name: "Nonfat Greek yogurt", amount: "140 g" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Reduced-fat cream cheese", amount: "18 g" },
      { name: "Lemon zest", amount: "1 tsp" }
    ],
    steps: [
      "Blend every ingredient until the cream cheese and zest are evenly dispersed.",
      "Pour below the max fill line and freeze the pint level for 24 hours.",
      "Run Frozen Yogurt once and scrape down any icy ring.",
      "Add 1 tablespoon yogurt and re-spin once for a dense cheesecake texture."
    ],
    tips: ["Use only the yellow zest; the white pith can taste bitter.", "Let the pint sit for 5 minutes before spinning in a very cold freezer."],
    warnings: ["Do not exceed the max fill line.", "Use pasteurized dairy and refrigerate leftovers promptly."],
    alternatives: ["Use lime zest for a key-lime profile.", "Use cottage cheese in place of cream cheese and blend thoroughly."],
    tags: ["high protein", "low calorie", "dessert", "cutting"],
    creaminessScore: 90,
    sweetnessScore: 62,
    sourceType: "creamiai_original",
    sourceNote
  },
  {
    id: "salted-caramel-cold-brew",
    title: "Salted Caramel Cold Brew",
    creator: "CreamiAI Kitchen",
    image: breakfastImage,
    gallery: [breakfastImage, chocolateImage],
    prepMinutes: 6,
    freezeHours: 24,
    spinCycle: "Lite Ice Cream, then re-spin with 2 tbsp milk",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 230, protein: 35, carbs: 18, fat: 2, sugar: 7, fiber: 1 },
    ingredients: [
      { name: "Skim milk", amount: "260 ml" },
      { name: "Cold brew concentrate", amount: "40 ml" },
      { name: "Caramel protein powder", amount: "1 scoop" },
      { name: "Sugar-free caramel pudding mix", amount: "7 g" },
      { name: "Fine sea salt", amount: "1 pinch" }
    ],
    steps: [
      "Whisk or blend the milk, cold brew, protein powder, pudding mix, and salt until smooth.",
      "Pour below the max fill line and freeze level for 24 hours.",
      "Run Lite Ice Cream once and scrape the sides.",
      "Add 2 tablespoons milk and re-spin once until creamy."
    ],
    tips: ["Use decaf cold brew for an evening pint.", "Start with a small pinch of salt and adjust after spinning."],
    warnings: ["Keep the base below the max fill line.", "This recipe contains caffeine unless decaf coffee is used."],
    alternatives: ["Use vanilla protein plus 1 teaspoon caramel syrup.", "Replace cold brew with cooled espresso."],
    tags: ["high protein", "low calorie", "quick", "breakfast"],
    creaminessScore: 88,
    sweetnessScore: 68,
    sourceType: "creamiai_original",
    sourceNote
  },
  {
    id: "blueberry-muffin-breakfast",
    title: "Blueberry Muffin Breakfast",
    creator: "CreamiAI Kitchen",
    image: breakfastImage,
    gallery: [breakfastImage, fruitImage],
    prepMinutes: 10,
    freezeHours: 24,
    spinCycle: "Frozen Yogurt, re-spin, then Mix-In",
    difficulty: "Medium",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 351, protein: 32, carbs: 40, fat: 7, sugar: 16, fiber: 5 },
    ingredients: [
      { name: "Blueberries", amount: "120 g" },
      { name: "Nonfat Greek yogurt", amount: "170 g" },
      { name: "Vanilla protein powder", amount: "1/2 scoop" },
      { name: "Rolled oats", amount: "18 g" },
      { name: "Almond butter", amount: "10 g" }
    ],
    steps: [
      "Blend blueberries, yogurt, protein powder, oats, and almond butter until completely smooth.",
      "Pour below the max fill line and freeze level for 24 hours.",
      "Run Frozen Yogurt once, scrape the sides, and re-spin once if crumbly.",
      "For extra texture, add a spoonful of toasted oat crumble and run Mix-In once."
    ],
    tips: ["A pinch of cinnamon creates a baked-muffin aroma.", "Blend oats fully to avoid a grainy first spin."],
    warnings: ["Do not fill above the max line.", "Check nut-allergy needs before using almond butter."],
    alternatives: ["Use sunflower seed butter for a nut-free base.", "Use raspberries for a more tart pint."],
    tags: ["breakfast", "healthy", "high protein"],
    creaminessScore: 86,
    sweetnessScore: 69,
    sourceType: "creamiai_original",
    sourceNote
  },
  {
    id: "mint-cookie-chip",
    title: "Mint Cookie Chip",
    creator: "CreamiAI Kitchen",
    image: dessertImage,
    gallery: [dessertImage, chocolateImage],
    prepMinutes: 7,
    freezeHours: 24,
    spinCycle: "Lite Ice Cream, re-spin, then Mix-In",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 296, protein: 41, carbs: 24, fat: 4, sugar: 8, fiber: 2 },
    ingredients: [
      { name: "Skim milk", amount: "290 ml" },
      { name: "Vanilla protein powder", amount: "1 scoop" },
      { name: "Nonfat Greek yogurt", amount: "70 g" },
      { name: "Peppermint extract", amount: "1/8 tsp" },
      { name: "Mini chocolate chips", amount: "12 g" }
    ],
    steps: [
      "Blend milk, protein powder, yogurt, and peppermint extract until smooth.",
      "Pour below the max fill line and freeze level for 24 hours.",
      "Run Lite Ice Cream once, then re-spin with 1 tablespoon milk if powdery.",
      "Make a well, add mini chocolate chips, and run Mix-In once."
    ],
    tips: ["Peppermint extract is strong; measure carefully.", "Finely chopped dark chocolate stays easier to scoop than large chips."],
    warnings: ["Never exceed the max fill line.", "Add chocolate only after the base has been spun."],
    alternatives: ["Use cacao nibs for less sweetness.", "Use one crushed chocolate wafer instead of chips."],
    tags: ["high protein", "dessert", "quick"],
    creaminessScore: 91,
    sweetnessScore: 70,
    sourceType: "creamiai_original",
    sourceNote
  },
  {
    id: "peach-cobbler-pint",
    title: "Peach Cobbler Pint",
    creator: "CreamiAI Kitchen",
    image: fruitImage,
    gallery: [fruitImage, breakfastImage],
    prepMinutes: 10,
    freezeHours: 24,
    spinCycle: "Sorbet, re-spin, then Mix-In",
    difficulty: "Medium",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 312, protein: 30, carbs: 39, fat: 4, sugar: 22, fiber: 4 },
    ingredients: [
      { name: "Peach slices", amount: "190 g" },
      { name: "2% milk", amount: "150 ml" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Cinnamon", amount: "1/4 tsp" },
      { name: "Graham cracker", amount: "1 sheet" }
    ],
    steps: [
      "Blend peaches, milk, protein powder, and cinnamon until smooth.",
      "Pour below the max fill line and freeze level for 24 hours.",
      "Run Sorbet once and re-spin with 1 tablespoon milk if icy.",
      "Add crushed graham cracker and run Mix-In once."
    ],
    tips: ["Use ripe or thawed peaches for stronger flavor.", "Add a drop of almond extract for a bakery-style finish."],
    warnings: ["Keep the mixture below the max fill line.", "Remove peach pits and hard frozen chunks before blending."],
    alternatives: ["Use canned peaches packed in juice and drain them well.", "Use a cinnamon cereal square instead of graham cracker."],
    tags: ["dessert", "healthy", "holiday"],
    creaminessScore: 84,
    sweetnessScore: 77,
    sourceType: "creamiai_original",
    sourceNote
  },
  {
    id: "pumpkin-pie-protein",
    title: "Pumpkin Pie Protein Pint",
    creator: "CreamiAI Kitchen",
    image: dessertImage,
    gallery: [dessertImage, breakfastImage],
    prepMinutes: 8,
    freezeHours: 24,
    spinCycle: "Lite Ice Cream, then re-spin with 1 tbsp milk",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 279, protein: 32, carbs: 31, fat: 3, sugar: 12, fiber: 6 },
    ingredients: [
      { name: "Pumpkin puree", amount: "120 g" },
      { name: "Skim milk", amount: "230 ml" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Pumpkin pie spice", amount: "1/2 tsp" },
      { name: "Maple syrup", amount: "1 tsp" }
    ],
    steps: [
      "Blend pumpkin, milk, protein powder, spice, and maple syrup until silky.",
      "Pour below the max fill line and freeze level for 24 hours.",
      "Run Lite Ice Cream once and scrape the sides.",
      "Add 1 tablespoon milk and re-spin once until smooth."
    ],
    tips: ["Use plain pumpkin puree, not sweetened pie filling.", "A small pinch of salt balances the maple flavor."],
    warnings: ["Do not exceed the max fill line.", "Refrigerate opened pumpkin puree and use it promptly."],
    alternatives: ["Use sweet potato puree for a denser base.", "Use sugar-free maple syrup to reduce sugar."],
    tags: ["high protein", "holiday", "healthy", "dessert"],
    creaminessScore: 89,
    sweetnessScore: 65,
    sourceType: "creamiai_original",
    sourceNote
  },
  {
    id: "peanut-butter-jelly",
    title: "Peanut Butter & Jelly",
    creator: "CreamiAI Kitchen",
    image: breakfastImage,
    gallery: [breakfastImage, fruitImage],
    prepMinutes: 9,
    freezeHours: 24,
    spinCycle: "Ice Cream, re-spin, then Mix-In",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 391, protein: 40, carbs: 42, fat: 7, sugar: 19, fiber: 6 },
    ingredients: [
      { name: "2% milk", amount: "250 ml" },
      { name: "Vanilla protein powder", amount: "1 scoop" },
      { name: "Powdered peanut butter", amount: "20 g" },
      { name: "Strawberries", amount: "90 g" },
      { name: "Strawberry preserves", amount: "12 g" }
    ],
    steps: [
      "Blend milk, protein powder, powdered peanut butter, and strawberries until smooth.",
      "Pour below the max fill line and freeze level for 24 hours.",
      "Run Ice Cream once, then re-spin with 1 tablespoon milk if crumbly.",
      "Make a well, add the preserves, and run Mix-In once for a jelly ribbon."
    ],
    tips: ["Chill the preserves before Mix-In so the ribbon stays distinct.", "A pinch of salt sharpens the peanut flavor."],
    warnings: ["Keep the base below the max fill line.", "This recipe contains peanuts unless a substitution is used."],
    alternatives: ["Use powdered sunflower seed butter for a peanut-free version.", "Use raspberries and raspberry preserves for more tartness."],
    tags: ["high protein", "breakfast", "kids", "bulking"],
    creaminessScore: 92,
    sweetnessScore: 76,
    sourceType: "creamiai_original",
    sourceNote
  }
];
