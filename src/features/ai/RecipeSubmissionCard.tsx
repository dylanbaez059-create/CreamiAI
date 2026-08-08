import { CheckCircle2, CircleAlert, Plus, Trash2, UploadCloud } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import type { Nutrition, RecipeTag } from "@/domain/recipe";
import type { RecipeSubmission } from "@/domain/submission";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { submitRecipe } from "@/services/cloud/submissionSync";
import { createDraftSubmission, validateRecipeSubmission } from "@/services/recipes/submissionValidation";
import { useCreamiTheme } from "@/theme/ThemeProvider";

const tagOptions: RecipeTag[] = ["high protein", "low calorie", "dessert", "breakfast", "keto", "vegan", "kids", "quick", "bulking", "cutting", "healthy"];
const nutritionFields: Array<{ key: keyof Nutrition; label: string }> = [
  { key: "calories", label: "Calories" },
  { key: "protein", label: "Protein (g)" },
  { key: "carbs", label: "Carbs (g)" },
  { key: "fat", label: "Fat (g)" },
  { key: "sugar", label: "Sugar (g)" },
  { key: "fiber", label: "Fiber (g)" }
];

export function RecipeSubmissionCard() {
  const theme = useCreamiTheme();
  const { cloudUserId } = useAuthSession();
  const [submission, setSubmission] = useState<RecipeSubmission>(createDraftSubmission);
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const validation = useMemo(() => validateRecipeSubmission(submission), [submission]);

  function inputStyle(multiline = false) {
    return [styles.input, multiline && styles.multiline, { color: theme.colors.ink, borderColor: theme.colors.line, backgroundColor: theme.colors.elevated }];
  }

  function updateIngredient(index: number, key: "name" | "amount", value: string) {
    setSubmission((current) => ({ ...current, ingredients: current.ingredients.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item) }));
  }

  function updateStep(index: number, value: string) {
    setSubmission((current) => ({ ...current, steps: current.steps.map((step, stepIndex) => stepIndex === index ? value : step) }));
  }

  function updateNumber(key: "prepMinutes" | "freezeHours" | "creaminessScore" | "sweetnessScore", value: string) {
    setSubmission((current) => ({ ...current, [key]: Math.max(0, Number(value.replace(/[^0-9.]/g, "")) || 0) }));
  }

  function updateNutrition(key: keyof Nutrition, value: string) {
    setSubmission((current) => ({ ...current, nutrition: { ...current.nutrition, [key]: Math.max(0, Number(value.replace(/[^0-9.]/g, "")) || 0) } }));
  }

  function toggleTag(tag: RecipeTag) {
    setSubmission((current) => ({ ...current, tags: current.tags.includes(tag) ? current.tags.filter((item) => item !== tag) : [...current.tags, tag] }));
  }

  async function onSubmit() {
    if (submitting || !validation.valid) {
      setStatus(validation.valid ? null : "Fix required items before submitting.");
      return;
    }

    const reviewed: RecipeSubmission = {
      ...submission,
      title: submission.title.trim(),
      creatorName: submission.creatorName.trim(),
      spinCycle: submission.spinCycle.trim(),
      servingSize: submission.servingSize.trim(),
      ingredients: submission.ingredients.filter((item) => item.name.trim() && item.amount.trim()).map((item) => ({ name: item.name.trim(), amount: item.amount.trim() })),
      steps: submission.steps.map((step) => step.trim()).filter(Boolean),
      tips: submission.tips.map((item) => item.trim()).filter(Boolean),
      warnings: submission.warnings.map((item) => item.trim()).filter(Boolean),
      alternatives: submission.alternatives.map((item) => item.trim()).filter(Boolean),
      sourceNote: submission.sourceNote.trim()
    };

    setSubmitting(true);
    try {
      const result = await submitRecipe(cloudUserId ?? null, reviewed);
      setStatus(result.submitted ? "Recipe submitted for moderation. It is not public until reviewed." : result.reason);
      await trackEvent("recipe_submitted", { valid: true, warningCount: validation.warnings.length, submitted: result.submitted });
    } catch {
      setStatus("Submission is saved on this device and will retry after the connection recovers.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <GlassCard>
      <SectionHeader title="Submit your recipe" subtitle="Complete recipe data is checked before it enters moderation." icon={UploadCloud} />

      <FieldLabel>Recipe and creator</FieldLabel>
      <TextInput accessibilityLabel="Recipe title" value={submission.title} onChangeText={(title) => setSubmission((current) => ({ ...current, title: title.slice(0, 100) }))} placeholder="Recipe title" placeholderTextColor={theme.colors.muted} maxLength={100} style={inputStyle()} />
      <TextInput accessibilityLabel="Creator name" value={submission.creatorName} onChangeText={(creatorName) => setSubmission((current) => ({ ...current, creatorName: creatorName.slice(0, 60) }))} placeholder="Creator name" placeholderTextColor={theme.colors.muted} maxLength={60} style={inputStyle()} />

      <FieldLabel>Machine plan</FieldLabel>
      <View style={styles.fieldRow}>
        <NumberField label="Prep min" value={submission.prepMinutes} onChange={(value) => updateNumber("prepMinutes", value)} />
        <NumberField label="Freeze hr" value={submission.freezeHours} onChange={(value) => updateNumber("freezeHours", value)} />
      </View>
      <TextInput accessibilityLabel="Ninja Creami spin program" value={submission.spinCycle} onChangeText={(spinCycle) => setSubmission((current) => ({ ...current, spinCycle: spinCycle.slice(0, 180) }))} placeholder="Program and re-spin guidance" placeholderTextColor={theme.colors.muted} maxLength={180} style={inputStyle()} />
      <View style={styles.segmented}>
        {(["Easy", "Medium", "Advanced"] as const).map((difficulty) => {
          const selected = submission.difficulty === difficulty;
          return <Pressable key={difficulty} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => setSubmission((current) => ({ ...current, difficulty }))} style={[styles.segment, { backgroundColor: selected ? theme.colors.primary : theme.colors.elevated }]}><Text variant="caption" style={{ color: selected ? theme.colors.canvas : theme.colors.ink }}>{difficulty}</Text></Pressable>;
        })}
      </View>

      <FieldLabel>Ingredients</FieldLabel>
      {submission.ingredients.map((ingredient, index) => (
        <View key={`ingredient-${index}`} style={styles.editRow}>
          <TextInput accessibilityLabel={`Ingredient ${index + 1} name`} value={ingredient.name} onChangeText={(value) => updateIngredient(index, "name", value.slice(0, 100))} placeholder="Ingredient" placeholderTextColor={theme.colors.muted} style={[...inputStyle(), styles.fill]} />
          <TextInput accessibilityLabel={`Ingredient ${index + 1} amount`} value={ingredient.amount} onChangeText={(value) => updateIngredient(index, "amount", value.slice(0, 40))} placeholder="Amount" placeholderTextColor={theme.colors.muted} style={[...inputStyle(), styles.amount]} />
          <IconButton label={`Remove ingredient ${index + 1}`} disabled={submission.ingredients.length <= 3} onPress={() => setSubmission((current) => ({ ...current, ingredients: current.ingredients.filter((_, itemIndex) => itemIndex !== index) }))} />
        </View>
      ))}
      <AddButton label="Add ingredient" onPress={() => setSubmission((current) => ({ ...current, ingredients: [...current.ingredients, { name: "", amount: "" }] }))} />

      <FieldLabel>Step-by-step instructions</FieldLabel>
      {submission.steps.map((step, index) => (
        <View key={`step-${index}`} style={styles.editRow}>
          <Text variant="label" style={{ color: theme.colors.primary }}>{index + 1}</Text>
          <TextInput accessibilityLabel={`Recipe step ${index + 1}`} value={step} onChangeText={(value) => updateStep(index, value.slice(0, 500))} placeholder={index === 0 ? "Blend and prepare the base" : index === 1 ? "Freeze level and below the max fill line" : "Choose a program and explain re-spins"} placeholderTextColor={theme.colors.muted} multiline maxLength={500} style={[...inputStyle(true), styles.fill]} />
          <IconButton label={`Remove step ${index + 1}`} disabled={submission.steps.length <= 3} onPress={() => setSubmission((current) => ({ ...current, steps: current.steps.filter((_, stepIndex) => stepIndex !== index) }))} />
        </View>
      ))}
      <AddButton label="Add step" onPress={() => setSubmission((current) => ({ ...current, steps: [...current.steps, ""] }))} />

      <FieldLabel>Nutrition per pint</FieldLabel>
      <View style={styles.nutritionGrid}>
        {nutritionFields.map((field) => <NumberField key={field.key} label={field.label} value={submission.nutrition[field.key]} onChange={(value) => updateNutrition(field.key, value)} />)}
      </View>

      <FieldLabel>Expected texture</FieldLabel>
      <View style={styles.fieldRow}>
        <NumberField label="Creaminess / 100" value={submission.creaminessScore} onChange={(value) => updateNumber("creaminessScore", value)} />
        <NumberField label="Sweetness / 100" value={submission.sweetnessScore} onChange={(value) => updateNumber("sweetnessScore", value)} />
      </View>

      <FieldLabel>Tags</FieldLabel>
      <View style={styles.tags}>
        {tagOptions.map((tag) => {
          const selected = submission.tags.includes(tag);
          return <Pressable key={tag} accessibilityRole="checkbox" accessibilityState={{ checked: selected }} onPress={() => toggleTag(tag)} style={[styles.tag, { borderColor: selected ? theme.colors.primary : theme.colors.line, backgroundColor: selected ? theme.colors.primarySoft : theme.colors.elevated }]}><Text variant="caption" style={{ color: selected ? theme.colors.primary : theme.colors.ink }}>{tag}</Text></Pressable>;
        })}
      </View>

      <FieldLabel>Tips, safety, and substitutions</FieldLabel>
      <LinesInput label="Recipe tips" placeholder="One tip per line" values={submission.tips} onChange={(tips) => setSubmission((current) => ({ ...current, tips }))} />
      <LinesInput label="Safety warnings" placeholder="Required: include max fill line guidance" values={submission.warnings} onChange={(warnings) => setSubmission((current) => ({ ...current, warnings }))} />
      <LinesInput label="Ingredient alternatives" placeholder="One substitution per line" values={submission.alternatives} onChange={(alternatives) => setSubmission((current) => ({ ...current, alternatives }))} />
      <TextInput accessibilityLabel="Recipe source and rights note" value={submission.sourceNote} onChangeText={(sourceNote) => setSubmission((current) => ({ ...current, sourceNote: sourceNote.slice(0, 500) }))} placeholder="Original recipe, adapted with permission, or AI-assisted..." placeholderTextColor={theme.colors.muted} multiline maxLength={500} style={inputStyle(true)} />

      <View style={styles.badges}>
        <TrustBadge icon={validation.valid ? CheckCircle2 : CircleAlert} label={validation.valid ? "Ready for moderation" : "Needs edits"} tone={validation.valid ? "primary" : "berry"} />
        <TrustBadge icon={UploadCloud} label="Queued if offline" tone="gold" />
      </View>
      {[...validation.issues, ...validation.warnings].slice(0, 5).map((issue) => <Text key={issue} muted>{issue}</Text>)}
      {status ? <Text muted>{status}</Text> : null}
      <Pressable onPress={onSubmit} disabled={!validation.valid || submitting} accessibilityRole="button" accessibilityLabel="Submit recipe for review" accessibilityState={{ disabled: !validation.valid || submitting, busy: submitting }} style={[styles.submit, { backgroundColor: validation.valid ? theme.colors.primary : theme.colors.muted, opacity: submitting ? 0.7 : 1 }]}>
        <Text variant="label" style={{ color: theme.colors.canvas }}>{submitting ? "Submitting..." : "Submit for review"}</Text>
      </Pressable>
    </GlassCard>
  );
}

function FieldLabel({ children }: { children: string }) {
  return <Text variant="label">{children}</Text>;
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: string) => void }) {
  const theme = useCreamiTheme();
  return <View style={styles.numberField}><Text variant="caption" muted>{label}</Text><TextInput accessibilityLabel={label} value={String(value)} onChangeText={onChange} keyboardType="decimal-pad" style={[styles.numberInput, { color: theme.colors.ink, borderColor: theme.colors.line, backgroundColor: theme.colors.elevated }]} /></View>;
}

function LinesInput({ label, placeholder, values, onChange }: { label: string; placeholder: string; values: string[]; onChange: (values: string[]) => void }) {
  const theme = useCreamiTheme();
  return <TextInput accessibilityLabel={label} value={values.join("\n")} onChangeText={(value) => onChange(value.split("\n").slice(0, 12))} placeholder={placeholder} placeholderTextColor={theme.colors.muted} multiline maxLength={1500} style={[styles.input, styles.multiline, { color: theme.colors.ink, borderColor: theme.colors.line, backgroundColor: theme.colors.elevated }]} />;
}

function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useCreamiTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.addButton, { borderColor: theme.colors.line }]}><Plus size={17} color={theme.colors.primary} /><Text variant="label">{label}</Text></Pressable>;
}

function IconButton({ label, disabled, onPress }: { label: string; disabled: boolean; onPress: () => void }) {
  const theme = useCreamiTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={styles.iconButton}><Trash2 size={18} color={disabled ? theme.colors.line : theme.colors.danger} /></Pressable>;
}

const styles = StyleSheet.create({
  input: { minHeight: 48, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, fontFamily: "Inter_600SemiBold" },
  multiline: { minHeight: 82, paddingVertical: 10, textAlignVertical: "top" },
  fieldRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  editRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  fill: { flex: 1 },
  amount: { width: 96 },
  iconButton: { width: 40, height: 44, alignItems: "center", justifyContent: "center" },
  addButton: { alignSelf: "flex-start", minHeight: 42, flexDirection: "row", alignItems: "center", gap: 7, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12 },
  segmented: { flexDirection: "row", gap: 8 },
  segment: { flex: 1, minHeight: 42, alignItems: "center", justifyContent: "center", borderRadius: 8 },
  numberField: { flex: 1, minWidth: 112, gap: 5 },
  numberInput: { minHeight: 44, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, fontFamily: "Inter_600SemiBold" },
  nutritionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  submit: { minHeight: 50, alignItems: "center", justifyContent: "center", borderRadius: 8 }
});
