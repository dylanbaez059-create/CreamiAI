import type { Recipe, RecipeTag } from "@/domain/recipe";
import { supabase } from "@/services/cloud/supabaseClient";

const pageSize = 100;

type RecipeRow = {
  id: string;
  title: string;
  creator_name: string;
  image_url: string | null;
  gallery: string[] | null;
  prep_minutes: number;
  freeze_hours: number;
  spin_cycle: string;
  difficulty: Recipe["difficulty"];
  serving_size: string;
  nutrition: Recipe["nutrition"];
  ingredients: Recipe["ingredients"];
  steps: string[];
  tips: string[];
  warnings: string[];
  alternatives: string[];
  tags: RecipeTag[];
  creaminess_score: number;
  sweetness_score: number;
  rating: number;
  saves: number;
  source_type: Recipe["sourceType"];
  source_note: string | null;
};

export async function fetchApprovedRecipeCatalog(page = 0): Promise<Recipe[]> {
  if (!supabase) {
    return [];
  }

  const from = Math.max(0, page) * pageSize;
  const { data, error } = await supabase
    .from("recipes")
    .select("id, title, creator_name, image_url, gallery, prep_minutes, freeze_hours, spin_cycle, difficulty, serving_size, nutrition, ingredients, steps, tips, warnings, alternatives, tags, creaminess_score, sweetness_score, rating, saves, source_type, source_note")
    .eq("moderation_status", "approved")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) {
    throw new Error("The cloud recipe catalog could not be loaded.");
  }

  return (data as RecipeRow[]).map(normalizeRecipeRow).filter((recipe): recipe is Recipe => Boolean(recipe));
}

function normalizeRecipeRow(row: RecipeRow): Recipe | null {
  if (!row.id || !row.title || !row.image_url || !Array.isArray(row.ingredients) || !Array.isArray(row.steps) || row.steps.length < 3) {
    return null;
  }

  const processText = `${row.spin_cycle} ${row.steps.join(" ")}`;
  if (!/freez/i.test(processText) || !/spin/i.test(processText)) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    creator: row.creator_name,
    image: row.image_url,
    gallery: row.gallery?.length ? row.gallery : [row.image_url],
    prepMinutes: Number(row.prep_minutes),
    freezeHours: Number(row.freeze_hours),
    spinCycle: row.spin_cycle,
    difficulty: row.difficulty,
    servingSize: row.serving_size,
    rating: Number(row.rating),
    saves: Number(row.saves),
    nutrition: row.nutrition,
    ingredients: row.ingredients,
    steps: row.steps,
    tips: row.tips ?? [],
    warnings: row.warnings ?? [],
    alternatives: row.alternatives ?? [],
    tags: row.tags ?? [],
    creaminessScore: Number(row.creaminess_score),
    sweetnessScore: Number(row.sweetness_score),
    sourceType: row.source_type,
    sourceNote: row.source_note ?? undefined
  };
}
