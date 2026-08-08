import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { ArrowRight, Flame, ShieldCheck, Sparkles, Star, Timer, TrendingUp, UserRound, WifiOff } from "lucide-react-native";
import { useCallback, useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { GlassCard } from "@/components/GlassCard";
import { RecipeCard } from "@/components/RecipeCard";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { StatPill } from "@/components/StatPill";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import { coachInsights } from "@/data/planner";
import { currentUser, recipes } from "@/data/recipes";
import type { Recipe } from "@/domain/recipe";
import { getOfflineRecipes, getRecipeHistory } from "@/services/storage/offlineRecipes";
import type { RootStackParamList } from "@/types/navigation";
import { useCreamiTheme } from "@/theme/ThemeProvider";

export function HomeScreen() {
  const theme = useCreamiTheme();
  const { profile } = useAuthSession();
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === "web" && width >= 960;
  const user = profile ?? currentUser;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const recommendation = recipes[0];
  const [recentRecipes, setRecentRecipes] = useState<Recipe[]>([]);
  const [offlineCount, setOfflineCount] = useState(0);
  const continueRecipe = recentRecipes[0] ?? recommendation;
  const dailyInsight = coachInsights[0];

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getRecipeHistory(), getOfflineRecipes()])
        .then(([history, offline]) => {
          if (!active) {
            return;
          }
          setRecentRecipes(history);
          setOfflineCount(offline.length);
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
        <View style={styles.headerCopy}>
          <Text muted>Good evening, {user.name}</Text>
          <Text variant="hero">Ready for a perfect pint?</Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate("Tabs", { screen: "Profile" })}
          accessibilityRole="button"
          accessibilityLabel="Open profile, account, and settings"
          style={[styles.iconButton, { backgroundColor: theme.colors.elevated }]}
        >
          <UserRound size={22} color={theme.colors.ink} />
        </Pressable>
      </View>

      <View style={[styles.lead, desktop && styles.desktopLead]}>
        <Pressable style={desktop && styles.desktopHero} onPress={() => navigation.navigate("RecipeDetail", { recipe: recommendation })}>
          <LinearGradient colors={[theme.colors.primary, theme.colors.mint, theme.colors.peach]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
            <View style={[styles.heroCopy, desktop && styles.desktopHeroCopy]}>
              <View style={styles.aiLabel}>
                <Sparkles size={14} color="#173229" />
                <Text variant="label" style={{ color: "#173229" }}>
                  Today's recommendation
                </Text>
              </View>
              <Text variant="title" style={styles.heroText}>
                {recommendation.title}
              </Text>
              <Text style={styles.heroText}>{recommendation.nutrition.protein}g protein, under {recommendation.nutrition.calories} calories, tuned for {user.goal.toLowerCase()}.</Text>
              <View style={styles.heroAction}>
                <Text variant="label" style={{ color: "#173229" }}>
                  Open recipe
                </Text>
                <ArrowRight size={16} color="#173229" />
              </View>
            </View>
            <Image source={{ uri: recommendation.image }} style={[styles.heroImage, desktop && styles.desktopHeroImage]} contentFit="cover" />
          </LinearGradient>
        </Pressable>

        <View style={[styles.summaryColumn, desktop && styles.desktopSummary]}>
          <View style={styles.stats}>
            <StatPill label="Streak" value={`${user.streakDays}d`} />
            <StatPill label="Protein" value={`${user.macros.protein}g`} />
            <StatPill label="Offline" value={`${offlineCount}`} />
          </View>

          <View style={styles.trustRow}>
            <TrustBadge icon={ShieldCheck} label="Macro estimates reviewed" />
            <TrustBadge icon={WifiOff} label="Offline recipes" tone="gold" />
          </View>

          <GlassCard>
            <View style={styles.cardHeader}>
              <View style={styles.coachCopy}>
                <View style={styles.coachLabel}>
                  <Sparkles size={15} color={theme.colors.primary} />
                  <Text variant="label" style={{ color: theme.colors.primary }}>
                    AI nutrition coach
                  </Text>
                </View>
                <Text variant="section">{dailyInsight.title}</Text>
                <Text muted>{dailyInsight.body}</Text>
              </View>
              <TrendingUp size={22} color={theme.colors.gold} />
            </View>
          </GlassCard>
        </View>
      </View>

      <Pressable onPress={() => navigation.navigate("RecipeDetail", { recipe: continueRecipe })}>
      <GlassCard>
        <View style={styles.cardHeader}>
          <View>
            <Text variant="section">Continue where you left off</Text>
            <Text muted numberOfLines={2}>
              {recentRecipes.length ? continueRecipe.title : "Open a recipe and CreamiAI will keep your latest pint here."}
            </Text>
          </View>
          <ArrowRight size={20} color={theme.colors.primary} />
        </View>
      </GlassCard>
      </Pressable>

      {recentRecipes.length > 1 && (
        <>
          <SectionHeader title="Recently viewed" subtitle="Your latest pints stay close without needing cloud sync." />
          <FlatList
            horizontal
            data={recentRecipes.slice(0, 6)}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <RecipeCard recipe={item} onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })} />}
            ItemSeparatorComponent={() => <View style={{ width: 14 }} />}
            showsHorizontalScrollIndicator={false}
          />
        </>
      )}

      <SectionHeader title="Featured recipes" subtitle="Original CreamiAI formulations with complete freeze and spin plans." icon={Sparkles} />
      <FlatList
        horizontal
        data={recipes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RecipeCard recipe={item} onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })} />}
        ItemSeparatorComponent={() => <View style={{ width: 14 }} />}
        showsHorizontalScrollIndicator={false}
      />

      <SectionHeader title="Highest protein" subtitle="Pints ranked for macro impact, not just dessert energy." />
      {recipes
        .slice()
        .sort((a, b) => b.nutrition.protein - a.nutrition.protein)
        .slice(0, 4)
        .map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} compact onPress={(selected) => navigation.navigate("RecipeDetail", { recipe: selected })} />
        ))}

      <RecipeLane
        title="Lowest calories"
        subtitle="Creami-friendly pints when you want dessert to fit the day."
        icon={Flame}
        recipes={recipes.slice().sort((a, b) => a.nutrition.calories - b.nutrition.calories)}
        onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })}
      />
      <RecipeLane
        title="Quick recipes"
        subtitle="Fast prep, clear freeze plans, and no fussy steps."
        icon={Timer}
        recipes={recipes.slice().sort((a, b) => a.prepMinutes - b.prepMinutes)}
        onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })}
      />
      <RecipeLane
        title="Texture standouts"
        subtitle="Formulations ranked by estimated creaminess with repeatable spin guidance."
        icon={Star}
        recipes={recipes.slice().sort((a, b) => b.creaminessScore - a.creaminessScore)}
        onPress={(recipe) => navigation.navigate("RecipeDetail", { recipe })}
      />
    </Screen>
  );
}

function RecipeLane({ title, subtitle, icon, recipes: laneRecipes, onPress }: { title: string; subtitle: string; icon: typeof Sparkles; recipes: Recipe[]; onPress: (recipe: Recipe) => void }) {
  return (
    <>
      <SectionHeader title={title} subtitle={subtitle} icon={icon} />
      <FlatList
        horizontal
        data={laneRecipes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RecipeCard recipe={item} onPress={onPress} />}
        ItemSeparatorComponent={() => <View style={{ width: 14 }} />}
        showsHorizontalScrollIndicator={false}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16
  },
  headerCopy: {
    flex: 1,
    minWidth: 0
  },
  iconButton: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 23
  },
  lead: {
    gap: 20
  },
  desktopLead: {
    flexDirection: "row",
    alignItems: "stretch"
  },
  desktopHero: {
    flex: 1.55,
    minWidth: 0
  },
  summaryColumn: {
    gap: 14
  },
  desktopSummary: {
    flex: 1,
    minWidth: 340
  },
  heroCard: {
    minHeight: 278,
    borderRadius: 30,
    overflow: "hidden"
  },
  heroCopy: {
    zIndex: 1,
    width: "64%",
    gap: 12,
    padding: 22
  },
  desktopHeroCopy: {
    width: "58%",
    padding: 30
  },
  aiLabel: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.5)",
    paddingHorizontal: 10,
    paddingVertical: 7
  },
  heroText: {
    color: "#173229"
  },
  heroAction: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.58)",
    paddingHorizontal: 12,
    paddingVertical: 9
  },
  heroImage: {
    position: "absolute",
    right: -28,
    bottom: -18,
    width: 178,
    height: 238,
    borderTopLeftRadius: 72
  },
  desktopHeroImage: {
    right: 0,
    bottom: 0,
    width: "42%",
    height: "100%",
    borderTopLeftRadius: 72
  },
  stats: {
    flexDirection: "row",
    gap: 10
  },
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18
  },
  coachCopy: {
    flex: 1,
    gap: 6
  },
  coachLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  }
});
