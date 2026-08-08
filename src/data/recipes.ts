import type { GroceryItem, Recipe } from "@/domain/recipe";
import type { CreamiUser } from "@/domain/user";
import { originalRecipes } from "@/data/originalRecipes";
import { trendInspiredRecipes } from "@/data/trendInspiredRecipes";

const imageA = "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1200&q=80";
const imageB = "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=1200&q=80";
const imageC = "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80";
const imageD = "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1200&q=80";
const originalSourceNote = "Original CreamiAI formulation reviewed for Ninja Creami freeze, spin, re-spin, max-fill, and macro-estimate completeness. Nutrition remains an estimate until ingredients are verified from their labels.";

export const currentUser: CreamiUser = {
  name: "Creami chef",
  goal: "Maintenance",
  weightLbs: 0,
  premium: false,
  streakDays: 0,
  macros: {
    calories: 2000,
    protein: 120,
    carbs: 220,
    fat: 65
  }
};

export const recipes: Recipe[] = [
  {
    id: "protein-oreo-cloud",
    title: "Oreo Protein Cloud",
    creator: "CreamiAI Kitchen",
    image: imageA,
    gallery: [imageA, imageD],
    prepMinutes: 8,
    freezeHours: 24,
    spinCycle: "Lite Ice Cream, re-spin with 2 tbsp milk",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 286, protein: 52, carbs: 28, fat: 4, sugar: 8, fiber: 3 },
    ingredients: [
      { name: "Fairlife skim milk", amount: "300 ml", owned: true },
      { name: "Vanilla protein powder", amount: "1 scoop", owned: true },
      { name: "Sugar-free cheesecake pudding mix", amount: "8 g", owned: true },
      { name: "Oreo Thins", amount: "2 cookies", owned: false }
    ],
    steps: [
      "Blend milk, protein powder, and pudding mix until completely smooth.",
      "Freeze in a Creami pint on a level surface for 24 hours.",
      "Spin on Lite Ice Cream, scrape down the sides, then re-spin with milk.",
      "Add crushed Oreo Thins and run Mix-In for 20 seconds."
    ],
    tips: ["Use a pinch of salt to sharpen the cookie flavor.", "Let the pint sit 8 minutes before spinning if your freezer runs very cold."],
    warnings: ["Do not fill above the max line.", "Avoid whole cookies before the first spin."],
    alternatives: ["Use Greek yogurt for a tangier base.", "Swap Oreo Thins for a protein wafer bar."],
    tags: ["high protein", "dessert", "quick", "cutting"],
    creaminessScore: 94,
    sweetnessScore: 72,
    sourceType: "creamiai_original",
    sourceNote: originalSourceNote
  },
  {
    id: "strawberry-cheesecake-cut",
    title: "Strawberry Cheesecake Cut",
    creator: "CreamiAI Kitchen",
    image: imageB,
    gallery: [imageB, imageC],
    prepMinutes: 10,
    freezeHours: 24,
    spinCycle: "Sorbet, re-spin with Greek yogurt",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 238, protein: 38, carbs: 30, fat: 2, sugar: 14, fiber: 5 },
    ingredients: [
      { name: "Frozen strawberries", amount: "180 g", owned: true },
      { name: "Nonfat Greek yogurt", amount: "150 g", owned: true },
      { name: "Vanilla protein powder", amount: "1/2 scoop", owned: true },
      { name: "Reduced-fat cream cheese", amount: "18 g", owned: false }
    ],
    steps: [
      "Blend fruit, yogurt, protein, and cream cheese until glossy.",
      "Freeze level for 24 hours.",
      "Spin on Sorbet, then re-spin with one spoon of yogurt.",
      "Top with crushed graham cracker if macros allow."
    ],
    tips: ["Microwave strawberries for 20 seconds before blending for better color.", "Add lemon zest for a brighter cheesecake note."],
    warnings: ["High fruit bases can become icy without a creamy binder."],
    alternatives: ["Use cottage cheese instead of cream cheese.", "Use raspberries for lower sugar."],
    tags: ["low calorie", "high protein", "dessert", "cutting"],
    creaminessScore: 87,
    sweetnessScore: 66,
    sourceType: "creamiai_original",
    sourceNote: originalSourceNote
  },
  {
    id: "banana-peanut-bulk",
    title: "Banana Peanut Bulk Pint",
    creator: "CreamiAI Kitchen",
    image: imageC,
    gallery: [imageC],
    prepMinutes: 7,
    freezeHours: 24,
    spinCycle: "Ice Cream, re-spin with milk",
    difficulty: "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 512, protein: 46, carbs: 58, fat: 16, sugar: 27, fiber: 7 },
    ingredients: [
      { name: "Banana", amount: "1 medium", owned: true },
      { name: "2% milk", amount: "240 ml", owned: true },
      { name: "Chocolate protein powder", amount: "1 scoop", owned: true },
      { name: "Peanut butter", amount: "24 g", owned: true }
    ],
    steps: [
      "Blend banana, milk, protein, and peanut butter.",
      "Freeze for 24 hours.",
      "Spin on Ice Cream and re-spin once.",
      "Add chocolate chips with Mix-In for a higher-calorie version."
    ],
    tips: ["Use ripe banana for natural sweetness.", "Add 1 g xanthan gum for a denser texture."],
    warnings: ["Nut butters add calories quickly; weigh them for macro accuracy."],
    alternatives: ["Use powdered peanut butter to reduce fat.", "Use oat milk for a softer flavor."],
    tags: ["bulking", "high protein", "breakfast"],
    creaminessScore: 91,
    sweetnessScore: 79,
    sourceType: "creamiai_original",
    sourceNote: originalSourceNote
  },
  {
    id: "vegan-mango-lassi",
    title: "Vegan Mango Lassi",
    creator: "CreamiAI Kitchen",
    image: imageD,
    gallery: [imageD, imageB],
    prepMinutes: 9,
    freezeHours: 24,
    spinCycle: "Sorbet, re-spin with coconut milk",
    difficulty: "Medium",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: { calories: 314, protein: 24, carbs: 45, fat: 7, sugar: 31, fiber: 6 },
    ingredients: [
      { name: "Frozen mango", amount: "220 g", owned: true },
      { name: "Soy milk", amount: "180 ml", owned: true },
      { name: "Vegan vanilla protein", amount: "1 scoop", owned: false },
      { name: "Cardamom", amount: "1 pinch", owned: true }
    ],
    steps: [
      "Blend all ingredients until no protein grit remains.",
      "Freeze for 24 hours.",
      "Spin on Sorbet.",
      "Re-spin with coconut milk until silky."
    ],
    tips: ["A tiny pinch of salt makes mango taste sweeter.", "Use soy milk for better protein than almond milk."],
    warnings: ["Some vegan proteins thicken heavily; add liquid gradually."],
    alternatives: ["Use pineapple for a brighter sorbet profile.", "Use coconut yogurt for a richer texture."],
    tags: ["vegan", "dessert", "healthy"],
    creaminessScore: 82,
    sweetnessScore: 84,
    sourceType: "creamiai_original",
    sourceNote: originalSourceNote
  },
  ...originalRecipes,
  ...trendInspiredRecipes
];

export const grocerySeed: GroceryItem[] = [
  { id: "milk", name: "Fairlife skim milk", aisle: "Dairy", amount: "2 bottles", checked: false },
  { id: "protein", name: "Vanilla protein powder", aisle: "Supplements", amount: "1 tub", checked: true },
  { id: "pudding", name: "Cheesecake pudding mix", aisle: "Baking", amount: "2 boxes", checked: false },
  { id: "berries", name: "Frozen strawberries", aisle: "Frozen", amount: "1 bag", checked: false },
  { id: "oreo", name: "Oreo Thins", aisle: "Snacks", amount: "1 pack", checked: false }
];
