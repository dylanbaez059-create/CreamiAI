import type { RouteProp } from "@react-navigation/native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Image } from "expo-image";
import { ArrowLeft, Bookmark, Flag, Heart, HeartPulse, Link, MessageCircle, Scale, Share2, ShieldCheck, Snowflake, Star } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Alert, Pressable, Share, StyleSheet, TextInput, View } from "react-native";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { GlassCard } from "@/components/GlassCard";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { StatPill } from "@/components/StatPill";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import type { Recipe } from "@/domain/recipe";
import { CookingMode } from "@/features/recipes/CookingMode";
import { SpinLogCard } from "@/features/recipes/SpinLogCard";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { addRecipeComment, fetchRecipeComments, rateRecipe, type RecipeComment } from "@/services/cloud/communitySync";
import { submitContentReport } from "@/services/moderation/contentReports";
import { formatIngredientAmount, machineCapacityLabel } from "@/services/recipes/recipeScaling";
import { buildDetailedCreamiSteps } from "@/services/recipes/detailedInstructions";
import { isFavoriteRecipe, isRecipeSavedOffline, recordRecipeHistory, removeFavoriteRecipe, removeOfflineRecipe, saveFavoriteRecipe, saveRecipeOffline } from "@/services/storage/offlineRecipes";
import { useAppSettings } from "@/settings/AppSettingsProvider";
import type { RootStackParamList } from "@/types/navigation";
import { useCreamiTheme } from "@/theme/ThemeProvider";

type RecipeDetailRoute = RouteProp<RootStackParamList, "RecipeDetail">;

export function RecipeDetailScreen() {
  const theme = useCreamiTheme();
  const navigation = useNavigation();
  const { settings } = useAppSettings();
  const { params } = useRoute<RecipeDetailRoute>();
  const recipe = params.recipe;
  const detailedSteps = buildDetailedCreamiSteps(recipe, (amount) => formatIngredientAmount(amount, settings.machineModel, settings.measurementSystem));
  const { cloudUserId } = useAuthSession();
  const [savedOffline, setSavedOffline] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [rating, setRating] = useState(Math.round(recipe.rating));
  const [comments, setComments] = useState<RecipeComment[]>([]);
  const [comment, setComment] = useState("");
  const [communityStatus, setCommunityStatus] = useState("");

  useEffect(() => {
    recordRecipeHistory(recipe).catch(() => undefined);
    isRecipeSavedOffline(recipe.id).then(setSavedOffline).catch(() => undefined);
    isFavoriteRecipe(recipe.id).then(setFavorite).catch(() => undefined);
    fetchRecipeComments(recipe.id).then(setComments).catch(() => undefined);
  }, [recipe]);

  async function submitRating(value: number) {
    setRating(value);
    if (!cloudUserId) {
      setCommunityStatus("Sign in from Profile to publish ratings and comments.");
      return;
    }
    try {
      const result = await rateRecipe(cloudUserId, recipe.id, value);
      setCommunityStatus(result.synced ? "Rating published." : "Rating saved and queued for sync.");
    } catch {
      setCommunityStatus("Rating could not be published. Please try again.");
    }
  }

  async function submitComment() {
    const body = comment.trim();
    if (!cloudUserId) {
      setCommunityStatus("Sign in from Profile to publish ratings and comments.");
      return;
    }
    try {
      const result = await addRecipeComment(cloudUserId, recipe.id, body);
      setComment("");
      setCommunityStatus(result.synced ? "Comment published." : "Comment saved and queued for sync.");
      if (result.synced) {
        setComments((current) => [{ id: `${recipe.id}-${Date.now()}`, body, createdAt: new Date().toISOString() }, ...current]);
      }
    } catch (error) {
      setCommunityStatus(error instanceof Error ? error.message : "Comment could not be published.");
    }
  }

  async function toggleOfflineSave() {
    if (savedOffline) {
      await removeOfflineRecipe(recipe.id);
      setSavedOffline(false);
      return;
    }

    await saveRecipeOffline(recipe);
    await trackEvent("recipe_saved_offline", { recipeId: recipe.id }).catch(() => undefined);
    setSavedOffline(true);
  }

  async function toggleFavorite() {
    if (favorite) {
      await removeFavoriteRecipe(recipe.id);
      setFavorite(false);
      return;
    }

    await saveFavoriteRecipe(recipe);
    await trackEvent("recipe_favorited", { recipeId: recipe.id }).catch(() => undefined);
    setFavorite(true);
  }

  async function shareRecipe() {
    await Share.share({
      title: recipe.title,
      message: `${recipe.title} by ${recipe.creator}: ${recipe.nutrition.protein}g protein, ${recipe.nutrition.calories} calories.`
    });
  }

  async function reportRecipe() {
    try {
      await submitContentReport({
        contentType: "recipe",
        contentId: recipe.id,
        recipeId: recipe.id,
        reporterId: cloudUserId,
        reason: "unsafe_recipe"
      });
      Alert.alert("Report received", "Thanks. Our moderation review will check the recipe steps, safety notes, and nutrition claims.");
    } catch {
      Alert.alert("Report saved", "Your report is saved and will sync when the connection is ready.");
    }
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Go back" style={[styles.iconButton, { backgroundColor: theme.colors.elevated }]}>
          <ArrowLeft size={22} color={theme.colors.ink} />
        </Pressable>
        <View style={styles.actions}>
          <Pressable
            onPress={toggleFavorite}
            accessibilityRole="button"
            accessibilityLabel={favorite ? "Remove favorite recipe" : "Favorite recipe"}
            style={[styles.iconButton, { backgroundColor: favorite ? theme.colors.primarySoft : theme.colors.elevated }]}
          >
            <Heart size={21} color={favorite ? theme.colors.berry : theme.colors.ink} fill={favorite ? theme.colors.berry : "transparent"} />
          </Pressable>
          <Pressable
            onPress={toggleOfflineSave}
            accessibilityRole="button"
            accessibilityLabel={savedOffline ? "Remove offline recipe" : "Save recipe offline"}
            style={[styles.iconButton, { backgroundColor: savedOffline ? theme.colors.primarySoft : theme.colors.elevated }]}
          >
            <Bookmark size={21} color={savedOffline ? theme.colors.primary : theme.colors.ink} fill={savedOffline ? theme.colors.primary : "transparent"} />
          </Pressable>
          <Pressable onPress={shareRecipe} accessibilityRole="button" accessibilityLabel="Share recipe" style={[styles.iconButton, { backgroundColor: theme.colors.elevated }]}>
            <Share2 size={21} color={theme.colors.ink} />
          </Pressable>
          <Pressable onPress={reportRecipe} accessibilityRole="button" accessibilityLabel="Report recipe" style={[styles.iconButton, { backgroundColor: theme.colors.elevated }]}>
            <Flag size={20} color={theme.colors.ink} />
          </Pressable>
        </View>
      </View>

      <Image source={{ uri: recipe.image }} style={styles.image} contentFit="cover" />
      <View>
        <Text variant="title">{recipe.title}</Text>
        <View style={styles.creatorRow}>
          <Text muted>{recipe.creator}</Text>
          {recipe.rating > 0 ? (
            <>
              <Star size={16} color={theme.colors.gold} fill={theme.colors.gold} />
              <Text>{recipe.rating.toFixed(1)}</Text>
            </>
          ) : (
            <Text muted>No community rating yet</Text>
          )}
        </View>
      </View>

      <View style={styles.stats}>
        <StatPill label="Calories" value={`${recipe.nutrition.calories}`} />
        <StatPill label="Protein" value={`${recipe.nutrition.protein}g`} />
        <StatPill label="Freeze" value={`${recipe.freezeHours}h`} />
      </View>

      <View style={styles.trustRow}>
        <TrustBadge icon={ShieldCheck} label="Safety notes included" />
        <TrustBadge icon={Scale} label="Macro estimate" tone="gold" />
        <TrustBadge icon={HeartPulse} label={recipe.tags[0]} tone="berry" />
        {recipe.sourceType === "creamiai_original" && <TrustBadge icon={ShieldCheck} label="CreamiAI original" />}
        {recipe.sourceType === "imported_link" && <TrustBadge icon={Link} label="Imported source" tone="gold" />}
        {favorite && <TrustBadge icon={Heart} label="Favorite" tone="berry" />}
        {savedOffline && <TrustBadge icon={Bookmark} label="Saved offline" tone="gold" />}
      </View>

      {recipe.sourceNote && (
        <GlassCard>
          <SectionHeader title="Source note" subtitle={sourceSubtitle(recipe.sourceType)} icon={Link} />
          <Text muted>{recipe.sourceNote}</Text>
        </GlassCard>
      )}

      <GlassCard>
        <SectionHeader title="Spin plan" subtitle={`Scaled for your ${machineCapacityLabel(settings.machineModel)}.`} icon={Snowflake} />
        <Text muted>{recipe.spinCycle}</Text>
      </GlassCard>

      <CookingMode recipe={recipe} />
      <SpinLogCard recipe={recipe} />

      <GlassCard>
        <SectionHeader title="Ingredients" subtitle="Owned items are tracked by Smart Fridge when cloud sync is configured." />
        {recipe.ingredients.map((ingredient) => (
          <View key={ingredient.name} style={styles.row}>
            <Text>{ingredient.name}</Text>
            <Text muted>{formatIngredientAmount(ingredient.amount, settings.machineModel, settings.measurementSystem)}</Text>
          </View>
        ))}
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Ninja Creami steps" subtitle="Step-by-step freeze, spin, re-spin, and mix-in guidance." />
        {detailedSteps.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text variant="label">{String(index + 1).padStart(2, "0")}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Tips and warnings" subtitle="Texture, safety, and substitution notes before you spin." />
        {[...recipe.tips, ...recipe.warnings].map((tip) => (
          <Text key={tip} muted>
            {tip}
          </Text>
        ))}
      </GlassCard>

      <GlassCard>
        <Text variant="section">Rate this pint</Text>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((value) => (
            <Pressable key={value} accessibilityRole="button" accessibilityLabel={`Rate ${value} out of 5`} accessibilityState={{ selected: value === rating }} onPress={() => submitRating(value)}>
              <Star size={28} color={theme.colors.gold} fill={value <= rating ? theme.colors.gold : "transparent"} />
            </Pressable>
          ))}
        </View>
        <Text muted>Ratings publish to your account when signed in.</Text>
      </GlassCard>

      <GlassCard>
        <View style={styles.commentHeading}>
          <MessageCircle size={20} color={theme.colors.primary} />
          <Text variant="section">Community notes</Text>
        </View>
        {comments.length === 0 ? <Text muted>No published notes yet. Share the exact change that improved your pint.</Text> : comments.map((item) => (
          <View key={item.id} style={[styles.publishedComment, { borderColor: theme.colors.line }]}>
            <Text>{item.body}</Text>
            <Text variant="caption" muted>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        ))}
        <TextInput
          accessibilityLabel="Recipe comment"
          value={comment}
          onChangeText={(value) => setComment(value.slice(0, 500))}
          placeholder="What did you change, and how was the texture?"
          placeholderTextColor={theme.colors.muted}
          multiline
          maxLength={500}
          style={[styles.commentInput, { color: theme.colors.ink, borderColor: theme.colors.line, backgroundColor: theme.colors.elevated }]}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Publish recipe comment" disabled={comment.trim().length < 3} onPress={submitComment} style={[styles.commentButton, { backgroundColor: comment.trim().length >= 3 ? theme.colors.primary : theme.colors.line }]}>
          <Text variant="label" style={{ color: theme.colors.canvas }}>
            Publish note
          </Text>
        </Pressable>
        {communityStatus ? <Text muted>{communityStatus}</Text> : null}
      </GlassCard>
    </Screen>
  );
}

function sourceSubtitle(sourceType: Recipe["sourceType"]) {
  if (sourceType === "creamiai_original") return "Original CreamiAI formulation with estimated nutrition and process review.";
  if (sourceType === "official") return "Original CreamiAI Kitchen development and process review.";
  if (sourceType === "user_submitted") return "Community recipe accepted through the moderation workflow.";
  if (sourceType === "ai_generated") return "AI-assisted recipe with estimated nutrition and deterministic process checks.";
  if (sourceType === "licensed") return "Published under a licensed content agreement.";
  return "Review imported or adapted details against the original source.";
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  actions: {
    flexDirection: "row",
    gap: 10
  },
  iconButton: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 23
  },
  image: {
    height: 310,
    borderRadius: 30
  },
  creatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8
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
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 8
  },
  step: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 8
  },
  stepText: {
    flex: 1
  },
  ratingRow: {
    flexDirection: "row",
    gap: 8
  },
  commentButton: {
    alignItems: "center",
    borderRadius: 8,
    marginTop: 10,
    paddingVertical: 12
  },
  commentHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  publishedComment: {
    gap: 4,
    borderBottomWidth: 1,
    paddingVertical: 10
  },
  commentInput: {
    minHeight: 84,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlignVertical: "top"
  }
});
