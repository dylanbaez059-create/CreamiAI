import { CalendarDays, ChevronLeft, ChevronRight, RotateCcw, ShoppingBasket, Sparkles } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { Text } from "@/components/Text";
import { useAuthSession } from "@/auth/AuthSessionProvider";
import { coachInsights, plannerWeek } from "@/data/planner";
import { currentUser, recipes } from "@/data/recipes";
import type { PlannerDay } from "@/domain/planner";
import type { GroceryItem } from "@/domain/recipe";
import { getGroceryItems, saveGroceryItems } from "@/services/storage/groceryList";
import { getPlannerWeek, resetPlannerWeek, savePlannerWeek } from "@/services/storage/plannerStorage";
import { useCreamiTheme } from "@/theme/ThemeProvider";

const mealSlots: PlannerDay["mealSlot"][] = ["Breakfast", "Lunch", "Dinner", "Snack"];

export function PlannerScreen() {
  const theme = useCreamiTheme();
  const { profile } = useAuthSession();
  const user = profile ?? currentUser;
  const [days, setDays] = useState(plannerWeek);
  const [status, setStatus] = useState("Loading your plan...");

  useEffect(() => {
    let active = true;
    getPlannerWeek()
      .then((saved) => {
        if (active) {
          setDays(saved);
          setStatus("Plan saved on this device.");
        }
      })
      .catch(() => active && setStatus("Your starter plan is ready. Changes will retry when storage is available."));
    return () => {
      active = false;
    };
  }, []);

  const totals = useMemo(
    () => days.reduce((sum, item) => ({ calories: sum.calories + item.recipe.nutrition.calories, protein: sum.protein + item.recipe.nutrition.protein }), { calories: 0, protein: 0 }),
    [days]
  );

  function updateDay(id: string, update: (item: PlannerDay) => PlannerDay) {
    setDays((current) => {
      const next = current.map((item) => (item.id === id ? update(item) : item));
      savePlannerWeek(next)
        .then(() => setStatus("Plan saved on this device."))
        .catch(() => setStatus("Could not save this change. Try again."));
      return next;
    });
  }

  function cycleRecipe(id: string, direction: -1 | 1) {
    updateDay(id, (item) => {
      const currentIndex = recipes.findIndex((recipe) => recipe.id === item.recipe.id);
      const recipe = recipes[(currentIndex + direction + recipes.length) % recipes.length];
      return { ...item, recipe, coachNote: buildCoachNote(recipe.nutrition.protein, recipe.nutrition.calories) };
    });
  }

  async function addPlanToGroceries() {
    try {
      const current = await getGroceryItems();
      const existing = new Set(current.map((item) => item.name.trim().toLowerCase()));
      const additions: GroceryItem[] = [];
      days.forEach(({ recipe }) => {
        recipe.ingredients.filter((ingredient) => !ingredient.owned).forEach((ingredient) => {
          const key = ingredient.name.trim().toLowerCase();
          if (!existing.has(key)) {
            existing.add(key);
            additions.push({ id: `plan-${recipe.id}-${key.replace(/[^a-z0-9]+/g, "-")}`, name: ingredient.name, aisle: inferAisle(ingredient.name), amount: ingredient.amount, checked: false });
          }
        });
      });
      await saveGroceryItems([...current, ...additions]);
      setStatus(additions.length ? `${additions.length} missing ingredient${additions.length === 1 ? "" : "s"} added to Grocery.` : "Every missing ingredient is already in Grocery.");
    } catch {
      setStatus("Could not update Grocery. Try again.");
    }
  }

  async function resetPlan() {
    const starter = await resetPlannerWeek();
    setDays(starter);
    setStatus("Starter week restored.");
  }

  return (
    <View style={styles.root}>
      <GlassCard>
        <View style={styles.row}>
          <Sparkles size={22} color={theme.colors.primary} />
          <View style={styles.fill}>
            <Text variant="section">Nutrition coach</Text>
            <Text muted>{user.goal} plan - {user.macros.protein}g daily protein target</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <Summary label="Week calories" value={totals.calories.toLocaleString()} />
          <Summary label="Week protein" value={`${totals.protein}g`} />
          <Summary label="Pints" value={`${days.length}`} />
        </View>
      </GlassCard>

      {coachInsights.map((insight) => (
        <GlassCard key={insight.id}>
          <Text variant="label" style={{ color: insight.priority === "high" ? theme.colors.berry : theme.colors.primary }}>{insight.priority} priority</Text>
          <Text variant="section">{insight.title}</Text>
          <Text muted>{insight.body}</Text>
        </GlassCard>
      ))}

      <GlassCard>
        <View style={styles.headingRow}>
          <View style={styles.row}>
            <CalendarDays size={22} color={theme.colors.gold} />
            <Text variant="section">Weekly pint plan</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Reset weekly plan" onPress={resetPlan} style={styles.iconButton}>
            <RotateCcw size={18} color={theme.colors.muted} />
          </Pressable>
        </View>
        {days.map((item) => (
          <View key={item.id} style={[styles.planRow, { borderColor: theme.colors.line }]}>
            <View style={styles.dayHeader}>
              <Text variant="section">{item.day}</Text>
              <Text variant="caption" muted>{item.recipe.nutrition.calories} cal - {item.recipe.nutrition.protein}g protein</Text>
            </View>
            <View accessibilityRole="radiogroup" style={styles.slots}>
              {mealSlots.map((slot) => {
                const selected = item.mealSlot === slot;
                return (
                  <Pressable key={slot} accessibilityRole="radio" accessibilityLabel={`${item.day} ${slot}`} accessibilityState={{ checked: selected }} onPress={() => updateDay(item.id, (current) => ({ ...current, mealSlot: slot }))} style={[styles.slot, { backgroundColor: selected ? theme.colors.primary : theme.colors.elevated }]}>
                    <Text variant="caption" style={{ color: selected ? theme.colors.canvas : theme.colors.ink }}>{slot}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.recipePicker}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Previous recipe for ${item.day}`} onPress={() => cycleRecipe(item.id, -1)} style={[styles.pickerButton, { borderColor: theme.colors.line }]}>
                <ChevronLeft size={20} color={theme.colors.primary} />
              </Pressable>
              <View style={styles.fill}>
                <Text variant="label" numberOfLines={2}>{item.recipe.title}</Text>
                <Text variant="caption" muted numberOfLines={2}>{item.coachNote}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Next recipe for ${item.day}`} onPress={() => cycleRecipe(item.id, 1)} style={[styles.pickerButton, { borderColor: theme.colors.line }]}>
                <ChevronRight size={20} color={theme.colors.primary} />
              </Pressable>
            </View>
          </View>
        ))}
        <Text variant="caption" muted>{status}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Add missing plan ingredients to grocery list" onPress={addPlanToGroceries} style={[styles.groceryButton, { backgroundColor: theme.colors.primary }]}>
          <ShoppingBasket size={18} color={theme.colors.canvas} />
          <Text variant="label" style={{ color: theme.colors.canvas }}>Add missing ingredients to Grocery</Text>
        </Pressable>
      </GlassCard>
    </View>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return <View style={styles.summary}><Text variant="section">{value}</Text><Text variant="caption" muted>{label}</Text></View>;
}

function buildCoachNote(protein: number, calories: number) {
  if (protein >= 45) return "High-protein choice for closing a larger daily macro gap.";
  if (calories <= 260) return "Lighter choice that leaves more room for the rest of the day.";
  return "Balanced variety for keeping the weekly plan satisfying.";
}

function inferAisle(name: string) {
  const normalized = name.toLowerCase();
  if (/milk|yogurt|cream cheese/.test(normalized)) return "Dairy";
  if (/protein/.test(normalized)) return "Supplements";
  if (/fruit|strawberr|mango|banana/.test(normalized)) return "Produce";
  if (/cookie|oreo|cracker|chip/.test(normalized)) return "Snacks";
  return "Pantry";
}

const styles = StyleSheet.create({
  root: { gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  fill: { flex: 1, minWidth: 0 },
  headingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  iconButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  summaryRow: { flexDirection: "row", gap: 8, paddingTop: 14 },
  summary: { flex: 1, minWidth: 0 },
  planRow: { gap: 9, borderTopWidth: 1, paddingVertical: 14 },
  dayHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 10 },
  slots: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  slot: { minHeight: 36, justifyContent: "center", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 7 },
  recipePicker: { flexDirection: "row", alignItems: "center", gap: 10 },
  pickerButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderWidth: 1, borderRadius: 12 },
  groceryButton: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 }
});
