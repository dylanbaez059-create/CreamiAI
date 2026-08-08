import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Award, Bookmark, Clock3, Cloud, Heart, History, Link, LockKeyhole, RotateCcw, Settings, UserRound } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { ProgressBar } from "@/components/ProgressBar";
import { RecipeCard } from "@/components/RecipeCard";
import { Screen } from "@/components/Screen";
import { StatPill } from "@/components/StatPill";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import { useAuthSession } from "@/auth/AuthSessionProvider";
import { currentUser } from "@/data/recipes";
import { PlannerScreen } from "@/features/planner/PlannerScreen";
import { PaywallCard } from "@/features/premium/PaywallCard";
import { PremiumGuard } from "@/features/premium/PremiumGuard";
import { AuthStatusCard } from "@/features/profile/AuthStatusCard";
import { SettingsScreen } from "@/features/settings/SettingsScreen";
import type { Recipe } from "@/domain/recipe";
import type { SpinLogEntry } from "@/domain/spinLog";
import type { AiGenerationHistoryItem } from "@/services/storage/aiHistory";
import { getAiGenerationHistory } from "@/services/storage/aiHistory";
import { getImportedRecipes } from "@/services/storage/importedRecipes";
import { getFavoriteRecipes, getOfflineRecipes, getRecipeHistory } from "@/services/storage/offlineRecipes";
import { getSpinLogs } from "@/services/storage/spinLog";
import { useCreamiTheme } from "@/theme/ThemeProvider";
import type { RootStackParamList } from "@/types/navigation";

export function ProfileScreen() {
  const theme = useCreamiTheme();
  const { profile } = useAuthSession();
  const user = profile ?? currentUser;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [mode, setMode] = useState<"profile" | "planner" | "settings">("profile");
  const [offlineRecipes, setOfflineRecipes] = useState<Recipe[]>([]);
  const [recipeHistory, setRecipeHistory] = useState<Recipe[]>([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState<Recipe[]>([]);
  const [importedRecipes, setImportedRecipes] = useState<Recipe[]>([]);
  const [aiHistory, setAiHistory] = useState<AiGenerationHistoryItem[]>([]);
  const [spinLogs, setSpinLogs] = useState<SpinLogEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getOfflineRecipes(), getRecipeHistory(), getFavoriteRecipes(), getImportedRecipes(), getAiGenerationHistory(), getSpinLogs()])
        .then(([offline, history, favorites, imported, ai, spins]) => {
          if (!active) {
            return;
          }
          setOfflineRecipes(offline);
          setRecipeHistory(history);
          setFavoriteRecipes(favorites);
          setImportedRecipes(imported);
          setAiHistory(ai);
          setSpinLogs(spins);
        })
        .catch(() => undefined);

      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <Screen>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: theme.colors.primarySoft }]}>
          <UserRound size={34} color={theme.colors.primary} />
        </View>
        <View style={styles.nameBlock}>
          <Text variant="title">{user.name}</Text>
          <Text muted>{user.goal}{user.weightLbs ? ` - ${user.weightLbs} lb` : ""}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Open settings" onPress={() => setMode("settings")} style={styles.headerButton}>
          <Settings size={22} color={theme.colors.muted} />
        </Pressable>
      </View>

      <View style={styles.stats}>
        <StatPill label="Calories" value={`${user.macros.calories}`} />
        <StatPill label="Carbs" value={`${user.macros.carbs}g`} />
        <StatPill label="Fat" value={`${user.macros.fat}g`} />
      </View>

      <GlassCard>
        <Text variant="section">Today's macro confidence</Text>
        <ProgressBar label="Protein" value={Math.min(96, user.macros.protein)} max={user.macros.protein} suffix="g" />
        <ProgressBar label="Calories" value={Math.min(1420, user.macros.calories)} max={user.macros.calories} />
        <View style={styles.trustRow}>
          <TrustBadge icon={LockKeyhole} label="Private by default" />
          <TrustBadge icon={Cloud} label="Cloud sync optional" tone="gold" />
        </View>
      </GlassCard>

      <View style={[styles.segmented, { backgroundColor: theme.colors.elevated }]}>
        {(["profile", "planner", "settings"] as const).map((item) => (
          <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: mode === item }} onPress={() => setMode(item)} style={[styles.segment, mode === item && { backgroundColor: theme.colors.primary }]}>
            <Text variant="label" style={{ color: mode === item ? theme.colors.canvas : theme.colors.muted }}>
              {item === "profile" ? "Profile" : item === "planner" ? "Planner" : "Settings"}
            </Text>
          </Pressable>
        ))}
      </View>

      {mode === "planner" ? (
        <PremiumGuard feature="Macro and meal planning">
          <PlannerScreen />
        </PremiumGuard>
      ) : mode === "settings" ? (
        <SettingsScreen />
      ) : (
        <>

      <AuthStatusCard />
      <PaywallCard />

      <GlassCard>
        <View style={styles.row}>
          <Award size={22} color={theme.colors.berry} />
          <View style={styles.nameBlock}>
            <Text variant="section">Achievements</Text>
            <Text muted>{user.streakDays}-day recipe streak - {favoriteRecipes.length} favorites - {offlineRecipes.length} saved offline.</Text>
          </View>
        </View>
      </GlassCard>

      <ProfileRecipeSection
        icon={<Heart size={20} color={theme.colors.berry} />}
        title="Favorite recipes"
        empty="Tap the heart on any recipe to build your personal Creami collection."
        recipes={favoriteRecipes}
        onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })}
      />
      <ProfileRecipeSection
        icon={<Bookmark size={20} color={theme.colors.primary} />}
        title="Saved offline"
        empty="Save a recipe from its detail screen and it will be available here without network."
        recipes={offlineRecipes}
        onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })}
      />
      <ProfileRecipeSection
        icon={<Link size={20} color={theme.colors.gold} />}
        title="Imported recipes"
        empty="Imported links from Discover appear here after review."
        recipes={importedRecipes}
        onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })}
      />
      <ProfileRecipeSection
        icon={<History size={20} color={theme.colors.gold} />}
        title="Recipe history"
        empty="Recently opened pints appear here so you can resume quickly."
        recipes={recipeHistory}
        onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })}
      />
      <GlassCard>
        <View style={styles.row}>
          <Clock3 size={20} color={theme.colors.berry} />
          <View style={styles.nameBlock}>
            <Text variant="section">AI history</Text>
            <Text muted>{aiHistory.length ? `${aiHistory.length} generated pint${aiHistory.length === 1 ? "" : "s"} stored locally.` : "Generated pints are stored locally first and sync when cloud services are configured."}</Text>
          </View>
        </View>
        {aiHistory.slice(0, 3).map((item) => (
          <View key={item.id} style={[styles.aiItem, { borderColor: theme.colors.line }]}>
            <View style={styles.nameBlock}>
              <Text>{item.recipe.title}</Text>
              <Text muted numberOfLines={1}>{item.request.prompt}</Text>
            </View>
            <Text variant="caption" muted>{item.recipe.nutrition.protein}g protein</Text>
          </View>
        ))}
      </GlassCard>
      <GlassCard>
        <View style={styles.row}>
          <RotateCcw size={20} color={theme.colors.primary} />
          <View style={styles.nameBlock}>
            <Text variant="section">Spin history</Text>
            <Text muted>{spinLogs.length ? `${spinLogs.length} saved spin${spinLogs.length === 1 ? "" : "s"}. Compare texture and passes before your next batch.` : "Log a finished pint from any recipe to build your own texture playbook."}</Text>
          </View>
        </View>
        {spinLogs.slice(0, 4).map((item) => (
          <View key={item.id} style={[styles.aiItem, { borderColor: theme.colors.line }]}>
            <View style={styles.nameBlock}>
              <Text>{item.recipeTitle}</Text>
              <Text muted numberOfLines={1}>{item.texture} - {item.spinCount} pass{item.spinCount === 1 ? "" : "es"}{item.note ? ` - ${item.note}` : ""}</Text>
            </View>
            <Text variant="caption" muted>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        ))}
      </GlassCard>
        </>
      )}
    </Screen>
  );
}

function ProfileRecipeSection({ icon, title, empty, recipes, onPress }: { icon: React.ReactNode; title: string; empty: string; recipes: Recipe[]; onPress: (recipe: Recipe) => void }) {
  return (
    <GlassCard>
      <View style={styles.row}>
        {icon}
        <View style={styles.nameBlock}>
          <Text variant="section">{title}</Text>
          <Text muted>{recipes.length ? `${recipes.length} recipe${recipes.length === 1 ? "" : "s"}` : empty}</Text>
        </View>
      </View>
      {recipes.slice(0, 3).map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} compact onPress={onPress} />
      ))}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14
  },
  avatar: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 32
  },
  nameBlock: {
    flex: 1
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  stats: {
    flexDirection: "row",
    gap: 10
  },
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 8
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  segmented: {
    flexDirection: "row",
    borderRadius: 18,
    padding: 4
  },
  segment: {
    flex: 1,
    alignItems: "center",
    borderRadius: 14,
    paddingVertical: 10
  },
  aiItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderTopWidth: 1,
    paddingTop: 12
  }
});
