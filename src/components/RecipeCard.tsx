import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { Clock, Flame, Star } from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import type { Recipe } from "@/domain/recipe";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { useCreamiTheme } from "@/theme/ThemeProvider";

type RecipeCardProps = {
  recipe: Recipe;
  onPress: (recipe: Recipe) => void;
  compact?: boolean;
};

export function RecipeCard({ recipe, onPress, compact }: RecipeCardProps) {
  const theme = useCreamiTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open recipe ${recipe.title}`}
      accessibilityHint={`${recipe.nutrition.calories} calories and ${recipe.nutrition.protein} grams protein.`}
      onPress={() => {
        if (theme.haptics) {
          Haptics.selectionAsync().catch(() => undefined);
        }
        trackEvent("recipe_opened", { recipeId: recipe.id, calories: recipe.nutrition.calories, protein: recipe.nutrition.protein }).catch(() => undefined);
        onPress(recipe);
      }}
      style={({ pressed }) => [
        styles.card,
        compact ? styles.compact : styles.wide,
        { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line, transform: [{ scale: pressed ? 0.985 : 1 }] }
      ]}
    >
      <Image source={{ uri: recipe.image }} style={[styles.image, compact && styles.compactImage]} contentFit="cover" transition={250} />
      <View style={styles.body}>
        <Text variant="section" numberOfLines={2} style={compact && styles.compactTitle}>
          {recipe.title}
        </Text>
        <Text muted numberOfLines={1}>
          {recipe.creator}
        </Text>
        <View style={styles.metrics}>
          <Metric icon={<Flame size={14} color={theme.colors.berry} />} value={`${recipe.nutrition.calories}`} />
          <Metric icon={<ChefProtein color={theme.colors.primary} />} value={`${recipe.nutrition.protein}g`} />
          <Metric icon={<Clock size={14} color={theme.colors.gold} />} value={`${recipe.prepMinutes}m`} />
          {recipe.rating > 0 && <Metric icon={<Star size={14} color={theme.colors.gold} fill={theme.colors.gold} />} value={recipe.rating.toFixed(1)} />}
        </View>
      </View>
    </Pressable>
  );
}

function ChefProtein({ color }: { color: string }) {
  return <Flame size={14} color={color} />;
}

function Metric({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <View style={styles.metric}>
      {icon}
      <Text variant="caption">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 22,
    overflow: "hidden"
  },
  wide: {
    width: 260
  },
  compact: {
    flexDirection: "row",
    minHeight: 124
  },
  image: {
    height: 154,
    width: "100%"
  },
  compactImage: {
    width: 118,
    height: "100%"
  },
  body: {
    flex: 1,
    gap: 6,
    padding: 14
  },
  compactTitle: {
    fontSize: 17,
    lineHeight: 22
  },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4
  },
  metric: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  }
});
