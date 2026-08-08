export type RecipeTag =
  | "high protein"
  | "low calorie"
  | "dessert"
  | "breakfast"
  | "keto"
  | "vegan"
  | "kids"
  | "quick"
  | "holiday"
  | "bulking"
  | "cutting"
  | "healthy";

export type Nutrition = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number;
  fiber: number;
};

export type Ingredient = {
  name: string;
  amount: string;
  owned?: boolean;
};

export type Recipe = {
  id: string;
  title: string;
  creator: string;
  image: string;
  gallery: string[];
  prepMinutes: number;
  freezeHours: number;
  spinCycle: string;
  difficulty: "Easy" | "Medium" | "Advanced";
  servingSize: string;
  rating: number;
  saves: number;
  nutrition: Nutrition;
  ingredients: Ingredient[];
  steps: string[];
  tips: string[];
  warnings: string[];
  alternatives: string[];
  tags: RecipeTag[];
  creaminessScore: number;
  sweetnessScore: number;
  sourceType?: "creamiai_original" | "official" | "user_submitted" | "imported_link" | "ai_generated" | "licensed";
  sourceNote?: string;
};

export type GroceryItem = {
  id: string;
  name: string;
  aisle: string;
  amount: string;
  checked: boolean;
};
