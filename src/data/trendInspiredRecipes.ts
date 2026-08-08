import type { Nutrition, Recipe } from "@/domain/recipe";

const chocolateImage = "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1200&q=80";
const fruitImage = "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=1200&q=80";
const yogurtImage = "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80";
const caramelImage = "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1200&q=80";
const coneImage = "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=1200&q=80";
const scoopImage = "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=1200&q=80";

type RecipeSeed = {
  id: string;
  title: string;
  image: string;
  prepMinutes: number;
  spinCycle: string;
  difficulty?: Recipe["difficulty"];
  nutrition: Nutrition;
  ingredients: Recipe["ingredients"];
  baseStep: string;
  finishStep: string;
  tips: string[];
  warnings?: string[];
  alternatives: string[];
  tags: Recipe["tags"];
  creaminessScore: number;
  sweetnessScore: number;
};

const sourceNote = "Original CreamiAI formulation informed by broad flavor and texture trends, not copied from a creator recipe. Nutrition uses generic ingredient-label estimates and should be recalculated from the exact products used. Photography is illustrative.";

function macros(protein: number, carbs: number, fat: number, sugar: number, fiber: number): Nutrition {
  return { calories: protein * 4 + carbs * 4 + fat * 9, protein, carbs, fat, sugar, fiber };
}

function makeRecipe(seed: RecipeSeed): Recipe {
  const firstProgram = seed.spinCycle.split(/,| then /i)[0];
  return {
    id: seed.id,
    title: seed.title,
    creator: "CreamiAI Kitchen",
    image: seed.image,
    gallery: [seed.image],
    prepMinutes: seed.prepMinutes,
    freezeHours: 24,
    spinCycle: seed.spinCycle,
    difficulty: seed.difficulty ?? "Easy",
    servingSize: "1 pint",
    rating: 0,
    saves: 0,
    nutrition: seed.nutrition,
    ingredients: seed.ingredients,
    steps: [
      seed.baseStep,
      "Pour into a Ninja Creami pint below the max fill line, smooth the surface, and freeze level for 24 hours.",
      `Install the frozen pint and run ${firstProgram.trim()} once before deciding whether it needs a re-spin.`,
      seed.finishStep
    ],
    tips: seed.tips,
    warnings: ["Keep the complete base and all additions below the max fill line.", ...(seed.warnings ?? [])],
    alternatives: seed.alternatives,
    tags: seed.tags,
    creaminessScore: seed.creaminessScore,
    sweetnessScore: seed.sweetnessScore,
    sourceType: "creamiai_original",
    sourceNote
  };
}

export const trendInspiredRecipes: Recipe[] = [
  makeRecipe({
    id: "vanilla-bean-protein",
    title: "Vanilla Bean Protein",
    image: scoopImage,
    prepMinutes: 7,
    spinCycle: "Lite Ice Cream, then re-spin with 1 tbsp skim milk",
    nutrition: macros(42, 20, 2, 9, 1),
    ingredients: [
      { name: "Skim milk", amount: "280 ml" },
      { name: "Nonfat Greek yogurt", amount: "90 g" },
      { name: "Vanilla whey protein", amount: "1 scoop" },
      { name: "Vanilla bean paste", amount: "1 tsp" },
      { name: "Sugar-free vanilla pudding mix", amount: "7 g" }
    ],
    baseStep: "Blend the milk, yogurt, protein, vanilla paste, and pudding mix until glossy and completely uniform.",
    finishStep: "Scrape the sides; if powdery, add 1 tablespoon skim milk and run Re-Spin once.",
    tips: ["A small pinch of salt rounds out the vanilla.", "Vanilla bean paste gives a fuller flavor than extract alone."],
    alternatives: ["Use lactose-free skim milk.", "Use 1 teaspoon vanilla extract if bean paste is unavailable."],
    tags: ["high protein", "low calorie", "quick"],
    creaminessScore: 91,
    sweetnessScore: 64
  }),
  makeRecipe({
    id: "cinnamon-roll-crunch",
    title: "Cinnamon Roll Crunch",
    image: caramelImage,
    prepMinutes: 9,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(38, 30, 4, 10, 3),
    ingredients: [
      { name: "2% milk", amount: "250 ml" },
      { name: "Low-fat cottage cheese", amount: "80 g" },
      { name: "Vanilla protein powder", amount: "1 scoop" },
      { name: "Ground cinnamon", amount: "1/2 tsp" },
      { name: "Cinnamon cereal squares", amount: "15 g" }
    ],
    baseStep: "Blend milk, cottage cheese, protein powder, and cinnamon until no curds remain; reserve the cereal.",
    finishStep: "Re-spin only if crumbly, then add crushed cereal to a center well and run Mix-In once.",
    tips: ["Toast the cereal briefly for a stronger bakery aroma.", "Blend cottage cheese fully to prevent graininess."],
    warnings: ["Contains dairy and may contain gluten."],
    alternatives: ["Use a gluten-free cinnamon cereal.", "Replace cottage cheese with Greek yogurt."],
    tags: ["high protein", "dessert", "breakfast"],
    creaminessScore: 92,
    sweetnessScore: 73
  }),
  makeRecipe({
    id: "dark-mocha-fudge",
    title: "Dark Mocha Fudge",
    image: chocolateImage,
    prepMinutes: 8,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(40, 24, 3, 8, 4),
    ingredients: [
      { name: "Skim milk", amount: "250 ml" },
      { name: "Cold brew concentrate", amount: "45 ml" },
      { name: "Chocolate protein powder", amount: "1 scoop" },
      { name: "Dutch-process cocoa", amount: "8 g" },
      { name: "Mini dark chocolate chips", amount: "10 g" }
    ],
    baseStep: "Blend milk, cold brew, protein powder, and cocoa until the cocoa is fully hydrated; reserve the chips.",
    finishStep: "Re-spin with milk if dry, then add the chips to a center well and run Mix-In once.",
    tips: ["Use decaf concentrate for an evening pint.", "Bloom the cocoa in a spoonful of warm milk before blending."],
    warnings: ["Contains caffeine unless decaf coffee is used."],
    alternatives: ["Replace cold brew with cooled espresso.", "Use cacao nibs instead of chocolate chips."],
    tags: ["high protein", "dessert", "quick"],
    creaminessScore: 89,
    sweetnessScore: 61
  }),
  makeRecipe({
    id: "campfire-graham-cloud",
    title: "Campfire Graham Cloud",
    image: chocolateImage,
    prepMinutes: 10,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(35, 37, 5, 16, 2),
    ingredients: [
      { name: "Skim milk", amount: "260 ml" },
      { name: "Nonfat Greek yogurt", amount: "80 g" },
      { name: "Chocolate protein powder", amount: "3/4 scoop" },
      { name: "Graham cracker", amount: "1 sheet" },
      { name: "Mini marshmallows", amount: "12 g" }
    ],
    baseStep: "Blend milk, yogurt, and protein until smooth; reserve the graham cracker and marshmallows.",
    finishStep: "After any needed re-spin, add chopped marshmallows and crushed graham cracker and run Mix-In once.",
    tips: ["Chill marshmallows before Mix-In so they cut cleanly.", "Add a drop of vanilla for a toasted-marshmallow impression."],
    warnings: ["Do not add large or frozen-hard mix-in pieces."],
    alternatives: ["Use a gluten-free graham-style cracker.", "Use chocolate cereal for a crunchier finish."],
    tags: ["dessert", "kids", "high protein"],
    creaminessScore: 88,
    sweetnessScore: 82
  }),
  makeRecipe({
    id: "birthday-cake-batter",
    title: "Birthday Cake Batter",
    image: coneImage,
    prepMinutes: 8,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(39, 30, 4, 12, 1),
    ingredients: [
      { name: "2% milk", amount: "260 ml" },
      { name: "Nonfat Greek yogurt", amount: "70 g" },
      { name: "Vanilla protein powder", amount: "1 scoop" },
      { name: "Almond extract", amount: "1/8 tsp" },
      { name: "Rainbow sprinkles", amount: "12 g" }
    ],
    baseStep: "Blend milk, yogurt, protein, and almond extract until smooth; reserve the sprinkles.",
    finishStep: "Re-spin if needed, add sprinkles to a center well, and run Mix-In once to limit color streaking.",
    tips: ["A tiny amount of almond extract creates the cake-batter note.", "Use jimmies rather than nonpareils for less color bleed."],
    warnings: ["Almond extract may be unsuitable for some nut allergies; check the label."],
    alternatives: ["Use clear vanilla instead of almond extract.", "Use naturally colored sprinkles."],
    tags: ["dessert", "kids", "high protein"],
    creaminessScore: 93,
    sweetnessScore: 80
  }),
  makeRecipe({
    id: "pistachio-rose",
    title: "Pistachio Rose",
    image: scoopImage,
    prepMinutes: 9,
    spinCycle: "Ice Cream, then re-spin without added liquid",
    difficulty: "Medium",
    nutrition: macros(32, 28, 9, 13, 3),
    ingredients: [
      { name: "2% milk", amount: "240 ml" },
      { name: "Nonfat Greek yogurt", amount: "100 g" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Pistachio butter", amount: "18 g" },
      { name: "Rose water", amount: "1/4 tsp" }
    ],
    baseStep: "Blend milk, yogurt, protein, pistachio butter, and rose water until emulsified and pale green.",
    finishStep: "Run Re-Spin once only if the first cycle is crumbly; the nut butter should provide enough softness without extra liquid.",
    tips: ["Rose water is strong; measure it rather than pouring freely.", "A pinch of cardamom adds warmth."],
    warnings: ["Contains pistachios and dairy."],
    alternatives: ["Use cashew butter for a different nut profile.", "Omit rose water and add vanilla."],
    tags: ["dessert", "high protein"],
    creaminessScore: 95,
    sweetnessScore: 67
  }),
  makeRecipe({
    id: "black-forest-cherry",
    title: "Black Forest Cherry",
    image: chocolateImage,
    prepMinutes: 10,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(36, 34, 4, 17, 4),
    ingredients: [
      { name: "Pitted dark cherries", amount: "130 g" },
      { name: "Skim milk", amount: "190 ml" },
      { name: "Chocolate protein powder", amount: "1 scoop" },
      { name: "Nonfat Greek yogurt", amount: "70 g" },
      { name: "Mini dark chocolate chips", amount: "10 g" }
    ],
    baseStep: "Blend cherries, milk, protein, and yogurt until the cherry skins are finely dispersed; reserve the chips.",
    finishStep: "Re-spin with milk if dry, then add the chips to a center well and run Mix-In once.",
    tips: ["Check every cherry for pits before blending.", "A drop of almond extract deepens the cherry flavor."],
    warnings: ["Never process cherry pits or large frozen fruit chunks."],
    alternatives: ["Use frozen raspberries for a tarter base.", "Use cacao nibs for less sugar."],
    tags: ["dessert", "high protein", "healthy"],
    creaminessScore: 87,
    sweetnessScore: 74
  }),
  makeRecipe({
    id: "orange-vanilla-cream",
    title: "Orange Vanilla Cream",
    image: fruitImage,
    prepMinutes: 8,
    spinCycle: "Frozen Yogurt, then re-spin with 1 tbsp yogurt",
    nutrition: macros(34, 29, 2, 18, 2),
    ingredients: [
      { name: "Mandarin orange segments", amount: "140 g" },
      { name: "Nonfat Greek yogurt", amount: "150 g" },
      { name: "Skim milk", amount: "120 ml" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Orange zest", amount: "1/2 tsp" }
    ],
    baseStep: "Drain the mandarins, then blend them with yogurt, milk, protein, and zest until completely smooth.",
    finishStep: "If powdery, add 1 tablespoon yogurt and run Re-Spin once for a dense creamsicle texture.",
    tips: ["Use only the colored zest, not bitter white pith.", "Drain canned fruit thoroughly to control free water."],
    alternatives: ["Use fresh seedless orange segments.", "Use dairy-free yogurt and plant protein."],
    tags: ["healthy", "low calorie", "high protein"],
    creaminessScore: 86,
    sweetnessScore: 72
  }),
  makeRecipe({
    id: "pineapple-coconut-whip",
    title: "Pineapple Coconut Whip",
    image: fruitImage,
    prepMinutes: 7,
    spinCycle: "Sorbet, then re-spin with 1 tbsp coconut milk",
    nutrition: macros(22, 43, 5, 27, 5),
    ingredients: [
      { name: "Pineapple chunks", amount: "210 g" },
      { name: "Light coconut milk", amount: "150 ml" },
      { name: "Vanilla plant protein", amount: "3/4 scoop" },
      { name: "Lime juice", amount: "1 tsp" },
      { name: "Fine sea salt", amount: "1 pinch" }
    ],
    baseStep: "Blend pineapple, coconut milk, plant protein, lime, and salt until no fruit fibers or protein grit remain.",
    finishStep: "If icy or powdery, add 1 tablespoon coconut milk and run Re-Spin once.",
    tips: ["Use ripe pineapple for stronger flavor.", "Shake canned coconut milk before measuring."],
    warnings: ["Remove hard pineapple core pieces before blending."],
    alternatives: ["Use mango in place of pineapple.", "Use soy milk for more protein and less coconut flavor."],
    tags: ["vegan", "healthy", "dessert"],
    creaminessScore: 84,
    sweetnessScore: 78
  }),
  makeRecipe({
    id: "raspberry-lemon-froyo",
    title: "Raspberry Lemon Froyo",
    image: yogurtImage,
    prepMinutes: 8,
    spinCycle: "Frozen Yogurt, then re-spin with 1 tbsp yogurt",
    nutrition: macros(35, 25, 2, 13, 7),
    ingredients: [
      { name: "Raspberries", amount: "150 g" },
      { name: "Nonfat Greek yogurt", amount: "180 g" },
      { name: "Skim milk", amount: "100 ml" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Lemon zest", amount: "1/2 tsp" }
    ],
    baseStep: "Blend raspberries, yogurt, milk, protein, and lemon zest until the seeds are finely dispersed.",
    finishStep: "Add 1 tablespoon yogurt and Re-Spin once only if the first cycle is dry or crumbly.",
    tips: ["Strain the blended base if you prefer fewer seeds.", "A pinch of salt softens raspberry sharpness."],
    alternatives: ["Use blackberries for a deeper flavor.", "Use lime zest instead of lemon."],
    tags: ["high protein", "low calorie", "healthy"],
    creaminessScore: 85,
    sweetnessScore: 60
  }),
  makeRecipe({
    id: "watermelon-lime-sorbet",
    title: "Watermelon Lime Sorbet",
    image: fruitImage,
    prepMinutes: 6,
    spinCycle: "Sorbet, then re-spin without added liquid",
    nutrition: macros(7, 45, 0, 35, 2),
    ingredients: [
      { name: "Seedless watermelon", amount: "330 g" },
      { name: "Strawberries", amount: "80 g" },
      { name: "Lime juice", amount: "2 tsp" },
      { name: "Collagen peptides", amount: "10 g" },
      { name: "Fine sea salt", amount: "1 pinch" }
    ],
    baseStep: "Blend watermelon, strawberries, lime, collagen, and salt until fluid and seed-free.",
    finishStep: "Run Re-Spin without adding liquid if the first Sorbet cycle looks flaky; serve immediately for the best body.",
    tips: ["Choose dense, sweet watermelon rather than pale fruit.", "Collagen adds some solids but is not a complete-protein substitute."],
    warnings: ["This high-water sorbet refreezes firmly; process only when fully level."],
    alternatives: ["Omit collagen for a fully fruit-based sorbet.", "Use lemon juice in place of lime."],
    tags: ["vegan", "low calorie", "healthy", "quick"],
    creaminessScore: 72,
    sweetnessScore: 76
  }),
  makeRecipe({
    id: "apple-pie-protein",
    title: "Apple Pie Protein",
    image: caramelImage,
    prepMinutes: 10,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(31, 41, 4, 22, 5),
    ingredients: [
      { name: "Unsweetened applesauce", amount: "150 g" },
      { name: "Skim milk", amount: "200 ml" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Apple pie spice", amount: "1/2 tsp" },
      { name: "Graham cracker", amount: "1 sheet" }
    ],
    baseStep: "Blend applesauce, milk, protein, and spice until smooth; reserve the graham cracker.",
    finishStep: "Re-spin with milk if needed, then add crushed graham cracker and run Mix-In once.",
    tips: ["Use unsweetened applesauce so sweetness stays controllable.", "A drop of maple extract adds baked depth."],
    warnings: ["Contains dairy and may contain gluten."],
    alternatives: ["Use pear puree for a milder fruit profile.", "Use a gluten-free oat crumble."],
    tags: ["dessert", "holiday", "high protein"],
    creaminessScore: 85,
    sweetnessScore: 71
  }),
  makeRecipe({
    id: "carrot-cake-froyo",
    title: "Carrot Cake Froyo",
    image: yogurtImage,
    prepMinutes: 11,
    spinCycle: "Frozen Yogurt, then re-spin with 1 tbsp yogurt",
    difficulty: "Medium",
    nutrition: macros(34, 34, 6, 17, 5),
    ingredients: [
      { name: "Cooked carrot puree", amount: "100 g" },
      { name: "Nonfat Greek yogurt", amount: "170 g" },
      { name: "2% milk", amount: "130 ml" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Walnut butter", amount: "12 g" }
    ],
    baseStep: "Cool the carrot puree, then blend it with yogurt, milk, protein, walnut butter, and a pinch of cinnamon until silky.",
    finishStep: "If crumbly, add 1 tablespoon yogurt and run Re-Spin once; dust lightly with cinnamon to serve.",
    tips: ["Steam carrots until very soft before pureeing.", "Cool every cooked ingredient before filling the pint."],
    warnings: ["Contains walnuts and dairy."],
    alternatives: ["Use sunflower seed butter for a nut-free version.", "Use pumpkin puree instead of carrot."],
    tags: ["dessert", "healthy", "high protein"],
    creaminessScore: 90,
    sweetnessScore: 65
  }),
  makeRecipe({
    id: "matcha-white-chocolate",
    title: "Matcha White Chocolate",
    image: scoopImage,
    prepMinutes: 9,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(38, 30, 5, 14, 2),
    ingredients: [
      { name: "2% milk", amount: "260 ml" },
      { name: "Vanilla protein powder", amount: "1 scoop" },
      { name: "Nonfat Greek yogurt", amount: "70 g" },
      { name: "Culinary matcha", amount: "1 tsp" },
      { name: "White chocolate chips", amount: "10 g" }
    ],
    baseStep: "Whisk matcha with 1 tablespoon warm milk, cool it, then blend with the remaining milk, protein, and yogurt; reserve the chips.",
    finishStep: "Re-spin with milk if dry, then add white chocolate chips and run Mix-In once.",
    tips: ["Sifting matcha prevents bitter clumps.", "Use culinary matcha with a fresh green aroma."],
    warnings: ["Matcha contains caffeine."],
    alternatives: ["Use decaffeinated green tea powder.", "Use cacao butter pieces for less sweetness."],
    tags: ["dessert", "high protein"],
    creaminessScore: 91,
    sweetnessScore: 69
  }),
  makeRecipe({
    id: "ube-coconut",
    title: "Ube Coconut",
    image: coneImage,
    prepMinutes: 9,
    spinCycle: "Lite Ice Cream, then re-spin with 1 tbsp coconut milk",
    nutrition: macros(28, 45, 7, 21, 4),
    ingredients: [
      { name: "Ube puree", amount: "100 g" },
      { name: "Light coconut milk", amount: "180 ml" },
      { name: "Soy milk", amount: "120 ml" },
      { name: "Vanilla plant protein", amount: "3/4 scoop" },
      { name: "Ube extract", amount: "1/4 tsp" }
    ],
    baseStep: "Blend ube puree, coconut milk, soy milk, plant protein, and ube extract until the puree is fully dispersed.",
    finishStep: "If powdery, add 1 tablespoon coconut milk and run Re-Spin once.",
    tips: ["Use plain cooked ube puree so sugar remains predictable.", "Ube extract varies in strength; start small."],
    warnings: ["Check extract coloring and allergen labels if those matter to you."],
    alternatives: ["Use purple sweet potato puree.", "Use dairy milk and whey protein if vegan preparation is not needed."],
    tags: ["vegan", "dessert"],
    creaminessScore: 89,
    sweetnessScore: 74
  }),
  makeRecipe({
    id: "horchata-protein",
    title: "Horchata Protein",
    image: caramelImage,
    prepMinutes: 8,
    spinCycle: "Lite Ice Cream, then re-spin with 1 tbsp milk",
    nutrition: macros(36, 34, 4, 14, 2),
    ingredients: [
      { name: "Rice milk", amount: "180 ml" },
      { name: "Skim milk", amount: "140 ml" },
      { name: "Vanilla protein powder", amount: "1 scoop" },
      { name: "Nonfat Greek yogurt", amount: "60 g" },
      { name: "Ground cinnamon", amount: "1/2 tsp" }
    ],
    baseStep: "Blend rice milk, skim milk, protein, yogurt, cinnamon, and a drop of vanilla until uniform.",
    finishStep: "If dry, add 1 tablespoon milk and run Re-Spin once; finish with a light cinnamon dusting.",
    tips: ["Use finely ground cinnamon to avoid grit.", "A tiny pinch of salt strengthens the rice-and-vanilla flavor."],
    alternatives: ["Use oat milk instead of rice milk.", "Use dairy-free yogurt and plant protein."],
    tags: ["high protein", "dessert"],
    creaminessScore: 88,
    sweetnessScore: 68
  }),
  makeRecipe({
    id: "key-lime-cheesecake",
    title: "Key Lime Cheesecake",
    image: yogurtImage,
    prepMinutes: 9,
    spinCycle: "Frozen Yogurt, re-spin with 1 tbsp yogurt, then Mix-In",
    nutrition: macros(37, 28, 3, 11, 1),
    ingredients: [
      { name: "Nonfat Greek yogurt", amount: "180 g" },
      { name: "Skim milk", amount: "180 ml" },
      { name: "Vanilla protein powder", amount: "3/4 scoop" },
      { name: "Key lime juice", amount: "1 tbsp" },
      { name: "Graham cracker", amount: "1 sheet" }
    ],
    baseStep: "Blend yogurt, milk, protein, lime juice, and 1/2 teaspoon zest until smooth; reserve the cracker.",
    finishStep: "Re-spin with yogurt if dry, then add crushed graham cracker and run Mix-In once.",
    tips: ["Add lime gradually and taste before freezing.", "Avoid white pith when zesting."],
    warnings: ["Contains dairy and may contain gluten."],
    alternatives: ["Use a gluten-free graham-style cracker.", "Use lemon for a brighter cheesecake profile."],
    tags: ["high protein", "low calorie", "dessert"],
    creaminessScore: 90,
    sweetnessScore: 63
  }),
  makeRecipe({
    id: "cereal-milk-crunch",
    title: "Cereal Milk Crunch",
    image: coneImage,
    prepMinutes: 10,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(38, 38, 4, 15, 3),
    ingredients: [
      { name: "Skim milk", amount: "280 ml" },
      { name: "Vanilla protein powder", amount: "1 scoop" },
      { name: "Nonfat Greek yogurt", amount: "60 g" },
      { name: "Toasted oat cereal", amount: "22 g" },
      { name: "Vanilla extract", amount: "1/2 tsp" }
    ],
    baseStep: "Soak half the cereal in milk for 10 minutes, strain, then blend the flavored milk with protein, yogurt, and vanilla; reserve the dry cereal.",
    finishStep: "Re-spin with milk if dry, then add the reserved cereal and run Mix-In once.",
    tips: ["Straining soaked cereal keeps the base smooth.", "Add dry cereal only at the end so it stays crisp."],
    warnings: ["Check cereal labels for gluten and nut cross-contact."],
    alternatives: ["Use gluten-free rice cereal.", "Use cinnamon cereal for a warmer flavor."],
    tags: ["high protein", "breakfast", "kids"],
    creaminessScore: 90,
    sweetnessScore: 76
  }),
  makeRecipe({
    id: "double-chocolate-55",
    title: "Double Chocolate 55",
    image: chocolateImage,
    prepMinutes: 8,
    spinCycle: "Lite Ice Cream, then re-spin with 1 tbsp milk",
    nutrition: macros(55, 21, 3, 8, 4),
    ingredients: [
      { name: "Fat-free ultra-filtered milk", amount: "300 ml" },
      { name: "Chocolate whey protein", amount: "1 1/2 scoops" },
      { name: "Nonfat Greek yogurt", amount: "80 g" },
      { name: "Dutch-process cocoa", amount: "8 g" },
      { name: "Sugar-free chocolate pudding mix", amount: "6 g" }
    ],
    baseStep: "Blend the milk, protein, yogurt, cocoa, and pudding mix until the cocoa is fully hydrated and no protein pockets remain.",
    finishStep: "If the first cycle is powdery, add 1 tablespoon milk and run Re-Spin once; stop as soon as the center is glossy.",
    tips: ["Blend twice with a scrape between passes because the protein load is high.", "A pinch of salt makes the cocoa taste rounder."],
    warnings: ["High-protein bases thicken while resting; do not add extra powder after filling."],
    alternatives: ["Use vanilla protein plus an extra teaspoon of cocoa.", "Use lactose-free ultra-filtered milk."],
    tags: ["high protein", "dessert", "cutting"],
    creaminessScore: 88,
    sweetnessScore: 66
  }),
  makeRecipe({
    id: "strawberry-vanilla-50",
    title: "Strawberry Vanilla 50",
    image: fruitImage,
    prepMinutes: 9,
    spinCycle: "Lite Ice Cream, then re-spin with 1 tbsp yogurt",
    nutrition: macros(50, 28, 2, 16, 5),
    ingredients: [
      { name: "Strawberries", amount: "150 g" },
      { name: "Fat-free ultra-filtered milk", amount: "230 ml" },
      { name: "Vanilla whey protein", amount: "1 1/4 scoops" },
      { name: "Nonfat Greek yogurt", amount: "120 g" },
      { name: "Vanilla extract", amount: "1/2 tsp" }
    ],
    baseStep: "Blend strawberries, milk, protein, yogurt, and vanilla until the berry seeds are finely dispersed and the base pours smoothly.",
    finishStep: "If crumbly, add 1 tablespoon yogurt and run Re-Spin once for a dense frozen-yogurt finish.",
    tips: ["Thaw frozen berries before blending so the base freezes as one even block.", "Taste before freezing because berry sweetness varies."],
    warnings: ["Remove strawberry stems and any hard frozen clusters before blending."],
    alternatives: ["Use raspberries and strain the seeds.", "Use lactose-free yogurt and milk."],
    tags: ["high protein", "low calorie", "healthy", "cutting"],
    creaminessScore: 89,
    sweetnessScore: 68
  }),
  makeRecipe({
    id: "peanut-butter-cup-50",
    title: "Peanut Butter Cup 50",
    image: chocolateImage,
    prepMinutes: 9,
    spinCycle: "Lite Ice Cream, re-spin with 1 tbsp milk, then Mix-In",
    nutrition: macros(50, 25, 6, 9, 5),
    ingredients: [
      { name: "Fat-free ultra-filtered milk", amount: "280 ml" },
      { name: "Chocolate whey protein", amount: "1 1/4 scoops" },
      { name: "Powdered peanut butter", amount: "24 g" },
      { name: "Nonfat Greek yogurt", amount: "70 g" },
      { name: "Mini chocolate chips", amount: "8 g" }
    ],
    baseStep: "Blend milk, protein, powdered peanut butter, and yogurt until smooth; reserve the mini chips.",
    finishStep: "Re-spin with milk only if dry, then add the mini chips to a center well and run Mix-In once.",
    tips: ["Powdered peanut butter disperses best when added while the blender is running.", "Keep chips small so the paddle distributes them evenly."],
    warnings: ["Contains peanuts and dairy."],
    alternatives: ["Use powdered sunflower seed butter for a peanut-free version.", "Use cacao nibs instead of chocolate chips."],
    tags: ["high protein", "dessert", "bulking"],
    creaminessScore: 92,
    sweetnessScore: 71
  })
];
