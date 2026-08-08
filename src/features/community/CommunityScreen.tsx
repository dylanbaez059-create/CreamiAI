import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ShieldCheck, UsersRound } from "lucide-react-native";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { GlassCard } from "@/components/GlassCard";
import { RecipeCard } from "@/components/RecipeCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import type { Recipe } from "@/domain/recipe";
import { fetchApprovedRecipeCatalog } from "@/services/cloud/recipeCatalog";
import type { RootStackParamList } from "@/types/navigation";

export function CommunityScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      fetchApprovedRecipeCatalog()
        .then((items) => active && setRecipes(items.filter((recipe) => recipe.sourceType === "user_submitted")))
        .catch(() => active && setRecipes([]))
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <View style={styles.root}>
      <GlassCard>
        <SectionHeader title="Community recipes" subtitle="Only approved submissions appear here." icon={UsersRound} />
        <View style={styles.badges}>
          <TrustBadge icon={ShieldCheck} label="Moderated before publishing" />
          <TrustBadge icon={ShieldCheck} label="Source and safety review" tone="gold" />
        </View>
        <Text muted>Ratings, notes, and reports are attached to real recipe records after sign-in.</Text>
      </GlassCard>

      {recipes.length ? recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} compact onPress={(selected) => navigation.navigate("RecipeDetail", { recipe: selected })} />
      )) : (
        <EmptyState
          icon={UsersRound}
          title={loading ? "Loading community recipes" : "No approved community recipes yet"}
          body={loading ? "Checking the moderated catalog." : "Submitted recipes stay private until review is complete. Use Create, then Submit recipe to send an original recipe for review."}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 14 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8 }
});
