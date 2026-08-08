import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { CheckSquare, ExternalLink, IceCreamBowl, Link, Search, ShieldCheck, SlidersHorizontal, Square } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { Linking, Pressable, StyleSheet, TextInput, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { RecipeCard } from "@/components/RecipeCard";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import { recipeCollections } from "@/data/collections";
import { recipes } from "@/data/recipes";
import { socialRecipeSources } from "@/data/socialRecipeSources";
import type { Recipe, RecipeTag } from "@/domain/recipe";
import { CommunityScreen } from "@/features/community/CommunityScreen";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { fetchApprovedRecipeCatalog } from "@/services/cloud/recipeCatalog";
import { importRecipeLink, isRestrictedSocialRecipeUrl } from "@/services/scanner/scanClient";
import { rankRecipes } from "@/services/search/recipeSearch";
import { getImportedRecipes, safeRecipeImportHost, saveImportedRecipe } from "@/services/storage/importedRecipes";
import { useCreamiTheme } from "@/theme/ThemeProvider";
import type { RootStackParamList } from "@/types/navigation";

const filters: Array<"All" | RecipeTag> = ["All", "high protein", "low calorie", "dessert", "keto", "vegan", "quick"];
type RecipeFilter = (typeof filters)[number];

export function DiscoverScreen() {
  const theme = useCreamiTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RecipeFilter>("All");
  const [mode, setMode] = useState<"recipes" | "community" | "sources">("recipes");
  const [sourceUrl, setSourceUrl] = useState("");
  const [pastedRecipeText, setPastedRecipeText] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importedRecipes, setImportedRecipes] = useState<Recipe[]>([]);
  const [cloudRecipes, setCloudRecipes] = useState<Recipe[]>([]);

  const rankedRecipes = useMemo(() => {
    const catalog = Array.from(new Map([...recipes, ...cloudRecipes].map((recipe) => [recipe.id, recipe])).values());
    return rankRecipes(catalog, query).filter(({ recipe }) => filter === "All" || recipe.tags.includes(filter));
  }, [cloudRecipes, filter, query]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getImportedRecipes()
        .then((items) => {
          if (active) {
            setImportedRecipes(items);
          }
        })
        .catch(() => undefined);
      fetchApprovedRecipeCatalog()
        .then((items) => {
          if (active) {
            setCloudRecipes(items);
          }
        })
        .catch(() => undefined);

      return () => {
        active = false;
      };
    }, [])
  );

  async function onImportLink() {
    const trimmed = sourceUrl.trim();
    if (!trimmed) {
      setImportStatus("Paste a public recipe link first.");
      return;
    }
    if (isRestrictedSocialRecipeUrl(trimmed) && !pastedRecipeText.trim()) {
      setImportStatus("Paste the public recipe caption or your own notes for social and video links.");
      return;
    }
    if (!rightsConfirmed) {
      setImportStatus("Confirm you have permission to save or adapt this recipe first.");
      return;
    }

    setImportStatus("Importing recipe details...");
    try {
      const imported = await importRecipeLink(trimmed, pastedRecipeText, rightsConfirmed);
      const recipe = await saveImportedRecipe(imported);
      setImportedRecipes(await getImportedRecipes());
      setSourceUrl("");
      setPastedRecipeText("");
      setRightsConfirmed(false);
      setImportStatus(`${recipe.title} saved from ${safeRecipeImportHost(trimmed)}.`);
      await trackEvent("recipe_link_imported", {
        host: safeRecipeImportHost(trimmed),
        ingredientCount: recipe.ingredients.length,
        stepCount: recipe.steps.length,
        calories: recipe.nutrition.calories,
        protein: recipe.nutrition.protein
      });
    } catch (caught) {
      setImportStatus(caught instanceof Error ? caught.message : "Recipe import failed. Please try again.");
    }
  }

  return (
    <Screen>
      <View>
        <Text variant="title">Discover</Text>
        <Text muted>Search by macros, ingredient, texture, season, creator, or craving.</Text>
      </View>

      <View style={[styles.segmented, { backgroundColor: theme.colors.elevated }]}>
        {(["recipes", "community", "sources"] as const).map((item) => (
          <Pressable
            key={item}
            onPress={() => setMode(item)}
            accessibilityRole="button"
            accessibilityLabel={`Show ${item}`}
            accessibilityState={{ selected: mode === item }}
            style={[styles.segment, mode === item && { backgroundColor: theme.colors.primary }]}
          >
            <Text variant="label" style={{ color: mode === item ? theme.colors.canvas : theme.colors.muted }}>
              {item === "recipes" ? "Recipes" : item === "community" ? "Community" : "Sources"}
            </Text>
          </Pressable>
        ))}
      </View>

      {mode === "community" ? (
        <CommunityScreen />
      ) : mode === "sources" ? (
        <CreatorSourceLibrary />
      ) : (
        <>
          <View style={[styles.search, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line }]}>
            <Search size={20} color={theme.colors.muted} />
            <TextInput
              value={query}
              onChangeText={(next) => {
                setQuery(next);
                if (next.trim().length >= 3) {
                  trackEvent("search_performed", { queryLength: next.trim().length, filter }).catch(() => undefined);
                }
              }}
              placeholder="Chocolate under 300 calories"
              placeholderTextColor={theme.colors.muted}
              style={[styles.input, { color: theme.colors.ink }]}
            />
            <SlidersHorizontal size={20} color={theme.colors.primary} />
          </View>

          <SectionHeader title="Collections" subtitle="Curated paths for common Creami goals." />
          <View style={styles.collectionGrid}>
            {recipeCollections.map((collection) => {
              const count = [...recipes, ...cloudRecipes].filter(collection.match).length;
              return (
                <Pressable
                  key={collection.id}
                  onPress={() => {
                    setQuery(collection.title);
                    setFilter("All");
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${collection.title} collection`}
                  style={[styles.collection, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line }]}
                >
                  <Text variant="section">{collection.title}</Text>
                  <Text muted>{collection.description}</Text>
                  <Text variant="label" style={{ color: theme.colors.primary }}>
                    {count === 1 ? "1 recipe" : `${count} recipes`}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.linkImport, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line }]}>
            <Link size={18} color={theme.colors.primary} />
            <TextInput
              value={sourceUrl}
              onChangeText={setSourceUrl}
              placeholder="Paste a YouTube, TikTok, Instagram, or recipe link"
              placeholderTextColor={theme.colors.muted}
              style={[styles.linkInput, { color: theme.colors.ink }]}
              autoCapitalize="none"
            />
            <Pressable onPress={onImportLink} accessibilityRole="button" accessibilityLabel="Import recipe link">
              <Text variant="label" style={{ color: theme.colors.primary }}>
                Import
              </Text>
            </Pressable>
          </View>

          <TextInput
            multiline
            value={pastedRecipeText}
            onChangeText={setPastedRecipeText}
            placeholder="Paste the creator's public recipe caption or your own ingredient notes"
            placeholderTextColor={theme.colors.muted}
            style={[styles.recipeTextInput, { color: theme.colors.ink, backgroundColor: theme.colors.elevated, borderColor: theme.colors.line }]}
          />

          <Pressable
            onPress={() => setRightsConfirmed((current) => !current)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: rightsConfirmed }}
            style={styles.permissionRow}
          >
            {rightsConfirmed ? <CheckSquare size={20} color={theme.colors.primary} /> : <Square size={20} color={theme.colors.muted} />}
            <Text style={styles.permissionText}>I have permission to save or adapt this recipe.</Text>
          </Pressable>

          {importStatus && <Text muted>{importStatus}</Text>}

          {importedRecipes.length > 0 && (
            <>
              <SectionHeader title="Imported links" subtitle="Structured Creami recipes saved from permitted sources or user-provided text." icon={Link} />
              {importedRecipes.slice(0, 3).map((recipe) => (
                <View key={recipe.id} style={styles.result}>
                  <RecipeCard recipe={recipe} compact onPress={(selected) => navigation.navigate("RecipeDetail", { recipe: selected })} />
                  <View style={styles.reasonRow}>
                    <TrustBadge icon={ShieldCheck} label="User-reviewed import" />
                    <TrustBadge icon={Link} label="Source note saved" tone="gold" />
                  </View>
                </View>
              ))}
            </>
          )}

          <View style={styles.filters}>
            {filters.map((item) => {
              const active = item === filter;
              const label = item === "All" ? item : item.replace(/\b\w/g, (letter) => letter.toUpperCase());
              return (
                <Pressable
                  key={item}
                  onPress={() => setFilter(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${item}`}
                  accessibilityState={{ selected: active }}
                  style={[styles.filter, { backgroundColor: active ? theme.colors.primary : theme.colors.elevated }]}
                >
                  <Text variant="caption" style={{ color: active ? theme.colors.canvas : theme.colors.ink }}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <SectionHeader title={query.trim() ? "Ranked matches" : "All recipes"} subtitle="Sorted by intent, macros, ingredients, texture, and verified community signals." />
          {rankedRecipes.map(({ recipe, reasons }) => (
            <View key={recipe.id} style={styles.result}>
              <RecipeCard recipe={recipe} compact onPress={(selected) => navigation.navigate("RecipeDetail", { recipe: selected })} />
              {reasons.length ? (
                <View style={styles.reasonRow}>
                  {reasons.map((reason) => (
                    <TrustBadge key={reason} icon={Search} label={reason} />
                  ))}
                </View>
              ) : null}
            </View>
          ))}

          {rankedRecipes.length === 0 ? (
            <EmptyState
              icon={IceCreamBowl}
              title="No matching pints"
              body="Try searching by flavor, macro target, ingredient, or texture. CreamiAI understands plain cravings too."
              actionLabel="Clear search"
              onAction={() => {
                setQuery("");
                setFilter("All");
              }}
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}

function CreatorSourceLibrary() {
  const theme = useCreamiTheme();
  return (
    <View style={styles.sourceLibrary}>
      <SectionHeader
        title="Creator sources"
        subtitle="Open public sources and import only with creator permission or your own supplied notes. CreamiAI does not copy social posts automatically."
        icon={ExternalLink}
      />
      {socialRecipeSources.map((source) => (
        <View key={source.id} style={[styles.sourceCard, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line }]}>
          <View style={styles.sourceDetails}>
            <Text variant="caption" style={{ color: theme.colors.primary }}>{source.platform}</Text>
            <Text variant="section">{source.title}</Text>
            <Text muted>{source.creator}</Text>
            <Text variant="caption" muted>{source.kind === "recipe" ? "Creator recipe link - permission required to import" : "Discovery link - opens on the original platform"}</Text>
          </View>
          <Pressable
            onPress={() => Linking.openURL(source.url)}
            accessibilityRole="link"
            accessibilityLabel={`Open ${source.title} on ${source.platform}`}
            style={[styles.openSource, { borderColor: theme.colors.line }]}
          >
            <ExternalLink size={18} color={theme.colors.primary} />
            <Text variant="label" style={{ color: theme.colors.primary }}>Open</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 16
  },
  input: {
    flex: 1,
    fontFamily: "Inter_600SemiBold",
    fontSize: 15
  },
  collectionGrid: {
    gap: 10
  },
  collection: {
    borderWidth: 1,
    borderRadius: 22,
    gap: 6,
    padding: 16
  },
  linkImport: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14
  },
  linkInput: {
    flex: 1,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  filter: {
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingVertical: 9
  },
  result: {
    gap: 8
  },
  reasonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingLeft: 4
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
  recipeTextInput: {
    minHeight: 104,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    textAlignVertical: "top"
  },
  permissionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 44
  },
  permissionText: {
    flex: 1
  },
  sourceLibrary: {
    gap: 12
  },
  sourceCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  sourceDetails: {
    flex: 1,
    gap: 4
  },
  openSource: {
    minWidth: 72,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 4
  }
});
