import type { GroceryItem, Ingredient } from "@/domain/recipe";
import { supabase } from "@/services/cloud/supabaseClient";
import { enqueueSyncItem } from "@/services/storage/syncQueue";

export async function syncFridgeItem(userId: string, ingredient: Ingredient) {
  if (!supabase) {
    await enqueueSyncItem({ type: "fridge_item", payload: { userId, ingredient } });
    return { synced: false, reason: "Supabase not configured" as const };
  }

  const { error } = await supabase.from("fridge_items").insert({
    user_id: userId,
    name: ingredient.name,
    amount: ingredient.amount,
    source: "scanner"
  });

  if (error) {
    await enqueueSyncItem({ type: "fridge_item", payload: { userId, ingredient } });
    throw error;
  }

  return { synced: true as const };
}

export async function syncGroceryItem(userId: string, item: GroceryItem) {
  if (!supabase) {
    await enqueueSyncItem({ type: "grocery_item", payload: { userId, item } });
    return { synced: false, reason: "Supabase not configured" as const };
  }

  const { error } = await supabase.from("grocery_items").upsert({
    id: item.id,
    user_id: userId,
    name: item.name,
    aisle: item.aisle,
    amount: item.amount,
    checked: item.checked
  });

  if (error) {
    await enqueueSyncItem({ type: "grocery_item", payload: { userId, item } });
    throw error;
  }

  return { synced: true as const };
}
