import Slider from "@react-native-community/slider";
import { AlertTriangle, Refrigerator, Server, ShieldCheck, ShoppingBasket, WandSparkles, WifiOff } from "lucide-react-native";
import type React from "react";
import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import { recipes, currentUser } from "@/data/recipes";
import type { GeneratedCreamiRecipe } from "@/domain/ai";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { generateCreamiRecipe } from "@/services/ai/aiClient";
import { withFeasibleTargets } from "@/services/ai/nutritionFeasibility";
import { syncAiGeneration } from "@/services/cloud/aiHistorySync";
import { saveAiGeneration } from "@/services/storage/aiHistory";
import { getFridgeInventory, type FridgeInventoryItem } from "@/services/storage/fridgeInventory";
import { useCreamiTheme } from "@/theme/ThemeProvider";
import { PremiumGuard } from "@/features/premium/PremiumGuard";
import { RecipeSubmissionCard } from "@/features/ai/RecipeSubmissionCard";

export function RecipeGeneratorScreen() {
  const theme = useCreamiTheme();
  const { profile, cloudUserId } = useAuthSession();
  const user = profile ?? currentUser;
  const [prompt, setPrompt] = useState("Cookies and cream with at least 50g protein");
  const [protein, setProtein] = useState(50);
  const [calories, setCalories] = useState(320);
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedCreamiRecipe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"ai" | "submit">("ai");
  const [fridgeItems, setFridgeItems] = useState<FridgeInventoryItem[]>([]);
  const availableIngredients = fridgeItems.length ? fridgeItems : recipes[0].ingredients;
  const generationRequest = useMemo(() => ({
    prompt,
    goal: user.goal,
    targetProtein: protein,
    maxCalories: calories,
    availableIngredients
  }), [availableIngredients, calories, prompt, protein, user.goal]);
  const feasibility = useMemo(() => withFeasibleTargets(generationRequest), [generationRequest]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getFridgeInventory()
        .then((items) => {
          if (active) {
            setFridgeItems(items);
          }
        })
        .catch(() => undefined);

      return () => {
        active = false;
      };
    }, [])
  );

  async function onGenerate() {
    setLoading(true);
    setError(null);
    try {
      const response = await generateCreamiRecipe(generationRequest);
      setProvider(response.provider);
      setResult(response.recipe);
      await saveAiGeneration(response.provider, generationRequest, response.recipe);
      await syncAiGeneration(cloudUserId ?? null, response.provider, generationRequest, response.recipe).catch(() => undefined);
      await trackEvent("ai_recipe_generated", {
        provider: response.provider,
        targetProtein: protein,
        maxCalories: calories,
        resultProtein: response.recipe.nutrition.protein,
        resultCalories: response.recipe.nutrition.calories
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Recipe generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View>
        <Text variant="title">Create</Text>
        <Text muted>Ask for any flavor, macro target, diet style, or ingredient constraint.</Text>
      </View>

      <View accessibilityRole="tablist" style={[styles.segmented, { backgroundColor: theme.colors.elevated }]}>
        {(["ai", "submit"] as const).map((item) => {
          const selected = mode === item;
          return (
            <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected }} accessibilityLabel={item === "ai" ? "AI recipe creator" : "Submit a recipe"} onPress={() => setMode(item)} style={[styles.segment, selected && { backgroundColor: theme.colors.primary }]}>
              <Text variant="label" style={{ color: selected ? theme.colors.canvas : theme.colors.muted }}>{item === "ai" ? "AI recipe" : "Submit recipe"}</Text>
            </Pressable>
          );
        })}
      </View>

      {mode === "ai" ? (
        <>
      <PremiumGuard feature="Unlimited AI recipes">
        <GlassCard>
          <Text variant="section">AI recipe generator</Text>
          <View style={styles.trustRow}>
            <TrustBadge icon={fridgeItems.length ? Refrigerator : WifiOff} label={fridgeItems.length ? "Using Smart Fridge" : "Using starter pantry"} />
            <TrustBadge icon={ShieldCheck} label="Owned ingredients first" tone="gold" />
          </View>
          <TextInput
            multiline
            value={prompt}
            onChangeText={setPrompt}
            placeholder="I want chocolate but under 300 calories"
            placeholderTextColor={theme.colors.muted}
            style={[styles.prompt, { color: theme.colors.ink, borderColor: theme.colors.line }]}
          />

          <Control label="Protein" value={`${protein}g`}>
            <Slider minimumValue={20} maximumValue={80} step={5} value={protein} onValueChange={setProtein} minimumTrackTintColor={theme.colors.primary} />
          </Control>
          <Control label="Calories" value={`Under ${calories}`}>
            <Slider minimumValue={180} maximumValue={650} step={10} value={calories} onValueChange={setCalories} minimumTrackTintColor={theme.colors.berry} />
          </Control>

          {feasibility.notice && (
            <View style={[styles.notice, { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.gold }]}>
              <AlertTriangle size={18} color={theme.colors.gold} />
              <Text style={styles.noticeText}>{feasibility.notice}</Text>
            </View>
          )}

          <View style={[styles.inventoryPanel, { borderColor: theme.colors.line }]}>
            <View style={styles.panelHeader}>
              <Refrigerator size={18} color={theme.colors.primary} />
              <Text variant="label" muted>
                Available ingredients
              </Text>
            </View>
            {availableIngredients.slice(0, 5).map((ingredient) => (
              <View key={`${ingredient.name}-${ingredient.amount}`} style={styles.ingredientRow}>
                <Text>{ingredient.name}</Text>
                <Text muted>{ingredient.amount}</Text>
              </View>
            ))}
            <Text variant="caption" muted>
              {fridgeItems.length ? "Saved scanner results are used before starter pantry items." : "Save scanner results in Smart Fridge to make this fully personal."}
            </Text>
          </View>

          <Pressable
            onPress={onGenerate}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Generate AI recipe"
            accessibilityHint="Creates a Ninja Creami recipe using your prompt and macro targets."
            style={[styles.generate, { backgroundColor: theme.colors.primary }]}
          >
            {loading ? <ActivityIndicator color={theme.colors.canvas} /> : <WandSparkles size={20} color={theme.colors.canvas} />}
            <Text variant="label" style={{ color: theme.colors.canvas }}>
              Generate recipe
            </Text>
          </Pressable>
          {error && (
            <View accessibilityRole="alert" style={[styles.notice, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.berry }]}>
              <AlertTriangle size={18} color={theme.colors.berry} />
              <Text style={styles.noticeText}>{error}</Text>
            </View>
          )}
        </GlassCard>
      </PremiumGuard>

      {result && (
        <GlassCard>
          <SectionHeader title={result.title} subtitle={providerSubtitle(provider)} icon={WandSparkles} />
          <View style={styles.trustRow}>
            <TrustBadge icon={provider === "fallback" ? WifiOff : Server} label={providerLabel(provider)} tone={provider === "fallback" ? "gold" : "primary"} />
            <TrustBadge icon={ShieldCheck} label="Creation checks passed" tone="primary" />
            <TrustBadge icon={ShieldCheck} label="Nutrition estimate" tone="berry" />
            <TrustBadge icon={fridgeItems.length ? Refrigerator : ShoppingBasket} label={fridgeItems.length ? "Fridge-aware recipe" : "Starter pantry recipe"} />
          </View>
          <Text muted>{result.tasteEstimate}</Text>
          {result.constraintNotice && (
            <View style={[styles.notice, { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.gold }]}>
              <AlertTriangle size={18} color={theme.colors.gold} />
              <Text style={styles.noticeText}>{result.constraintNotice}</Text>
            </View>
          )}
          <View style={styles.scoreRow}>
            <Score label="Creamy" value={result.creaminessScore} />
            <Score label="Sweet" value={result.sweetnessScore} />
            <Score label="Protein" value={result.nutrition.protein} suffix="g" />
          </View>
          {result.verification && (
            <View style={[styles.verificationPanel, { borderColor: theme.colors.line }]}>
              <Text variant="section">Creation checks</Text>
              {result.verification.checks.map((check) => (
                <View key={check} style={styles.checkRow}>
                  <ShieldCheck size={17} color={theme.colors.primary} />
                  <Text style={styles.noticeText}>{check}</Text>
                </View>
              ))}
              <Text variant="caption" muted>Nutrition is an estimate until ingredient labels and exact brands are supplied.</Text>
            </View>
          )}
          <Text variant="section">Creami process</Text>
          <Text><Text variant="label">Freeze: </Text>{result.freezeInstructions}</Text>
          <Text><Text variant="label">Spin: </Text>{result.spinInstructions}</Text>
          <Text><Text variant="label">Re-spin: </Text>{result.respinRecommendation}</Text>
          <Text variant="section">Step by step</Text>
          {result.steps.map((step, index) => (
            <Text key={`${index}-${step}`}>{index + 1}. {step.replace(/^\d+[.)]\s*/, "")}</Text>
          ))}
          {result.shoppingList.length > 0 && (
            <>
              <Text variant="section">Missing ingredients</Text>
              {result.shoppingList.map((ingredient) => (
                <View key={`${ingredient.name}-${ingredient.amount}`} style={styles.ingredientRow}>
                  <Text>{ingredient.name}</Text>
                  <Text muted>{ingredient.amount}</Text>
                </View>
              ))}
            </>
          )}
        </GlassCard>
      )}
        </>
      ) : (
        <RecipeSubmissionCard />
      )}
    </Screen>
  );
}

function providerLabel(provider: string | null) {
  if (provider === "nvidia-proxy") {
    return "NVIDIA secure AI";
  }
  if (provider === "openai-proxy") {
    return "Secure AI proxy";
  }
  if (provider === "ollama") {
    return "Local Ollama";
  }
  return "Offline fallback";
}

function providerSubtitle(provider: string | null) {
  if (provider === "nvidia-proxy") {
    return "Generated through NVIDIA NIM while keeping the provider key on the server.";
  }
  if (provider === "openai-proxy") {
    return "Generated through the configured server endpoint, keeping API keys out of the app.";
  }
  if (provider === "ollama") {
    return "Generated locally while developing with Ollama.";
  }
  return "Created from a deterministic fallback because no AI endpoint was reachable.";
}

function Control({ label, value, children }: React.PropsWithChildren<{ label: string; value: string }>) {
  return (
    <View style={styles.control}>
      <View style={styles.controlHeader}>
        <Text>{label}</Text>
        <Text muted>{value}</Text>
      </View>
      {children}
    </View>
  );
}

function Score({ label, value, suffix = "" }: { label: string; value: number; suffix?: string }) {
  return (
    <View style={styles.score}>
      <Text variant="label" muted>
        {label}
      </Text>
      <Text variant="section">
        {value}
        {suffix}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  segmented: {
    flexDirection: "row",
    borderRadius: 8,
    padding: 4
  },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8
  },
  prompt: {
    minHeight: 118,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    textAlignVertical: "top"
  },
  control: {
    gap: 6
  },
  controlHeader: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  generate: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 20
  },
  scoreRow: {
    flexDirection: "row",
    gap: 10,
    marginVertical: 8
  },
  score: {
    flex: 1
  },
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  inventoryPanel: {
    borderWidth: 1,
    borderRadius: 18,
    gap: 8,
    padding: 12
  },
  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  ingredientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 4
  },
  notice: {
    borderWidth: 1,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12
  },
  noticeText: {
    flex: 1
  },
  verificationPanel: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 8
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  }
});
