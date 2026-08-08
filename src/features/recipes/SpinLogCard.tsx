import { AlertTriangle, CheckCircle2, Minus, Plus, RotateCcw } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { Text } from "@/components/Text";
import type { Recipe } from "@/domain/recipe";
import type { SpinTexture } from "@/domain/spinLog";
import { saveSpinLog } from "@/services/storage/spinLog";
import { getTextureRescuePlan } from "@/services/recipes/textureRescue";
import { useAppSettings } from "@/settings/AppSettingsProvider";
import { useCreamiTheme } from "@/theme/ThemeProvider";

const textures: Array<{ value: SpinTexture; label: string }> = [
  { value: "powdery", label: "Powdery" },
  { value: "icy", label: "Icy" },
  { value: "creamy", label: "Creamy" },
  { value: "soft", label: "Too soft" }
];

export function SpinLogCard({ recipe }: { recipe: Recipe }) {
  const theme = useCreamiTheme();
  const { settings } = useAppSettings();
  const [texture, setTexture] = useState<SpinTexture>("creamy");
  const [spinCount, setSpinCount] = useState(1);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const rescue = getTextureRescuePlan(texture, settings.machineModel);

  async function save() {
    await saveSpinLog({
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      texture,
      spinCount,
      rating: texture === "creamy" ? 5 : texture === "powdery" || texture === "icy" ? 3 : 4,
      note: note.trim().slice(0, 500)
    });
    setSaved(true);
    setNote("");
  }

  return (
    <GlassCard>
      <View style={styles.heading}>
        <View style={[styles.icon, { backgroundColor: theme.colors.primarySoft }]}>
          <RotateCcw size={20} color={theme.colors.primary} />
        </View>
        <View style={styles.fill}>
          <Text variant="section">Spin log</Text>
          <Text muted>Remember what worked, then improve your next pint.</Text>
        </View>
      </View>

      <View style={styles.textureRow} accessibilityLabel="Texture after spinning">
        {textures.map((item) => {
          const selected = texture === item.value;
          return (
            <Pressable
              key={item.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => { setTexture(item.value); setSaved(false); }}
              style={[styles.texture, { borderColor: selected ? theme.colors.primary : theme.colors.line, backgroundColor: selected ? theme.colors.primarySoft : theme.colors.elevated }]}
            >
              <Text variant="caption" style={{ color: selected ? theme.colors.primary : theme.colors.ink }}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.rescue, { backgroundColor: theme.colors.primarySoft }]}>
        <View style={styles.rescueHeading}>
          <AlertTriangle size={18} color={theme.colors.primary} />
          <Text variant="label" style={{ color: theme.colors.primary }}>Texture rescue: {rescue.title}</Text>
        </View>
        {rescue.steps.map((step, index) => <Text key={step}>{index + 1}. {step}</Text>)}
        <Text variant="caption" muted>{rescue.caution}</Text>
      </View>

      <View style={[styles.counter, { borderColor: theme.colors.line }]}>
        <View style={styles.fill}>
          <Text variant="label">Spin passes</Text>
          <Text muted>Include re-spins and Mix-In cycles.</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Decrease spin passes" disabled={spinCount === 1} onPress={() => setSpinCount((value) => Math.max(1, value - 1))} style={styles.counterButton}>
          <Minus size={18} color={spinCount === 1 ? theme.colors.muted : theme.colors.ink} />
        </Pressable>
        <Text variant="section">{spinCount}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Increase spin passes" disabled={spinCount === 6} onPress={() => setSpinCount((value) => Math.min(6, value + 1))} style={styles.counterButton}>
          <Plus size={18} color={spinCount === 6 ? theme.colors.muted : theme.colors.ink} />
        </Pressable>
      </View>

      <TextInput
        accessibilityLabel="Spin notes"
        value={note}
        onChangeText={(value) => { setNote(value.slice(0, 500)); setSaved(false); }}
        placeholder="Optional note: liquid added, mix-ins, texture change..."
        placeholderTextColor={theme.colors.muted}
        multiline
        maxLength={500}
        style={[styles.input, { color: theme.colors.ink, borderColor: theme.colors.line, backgroundColor: theme.colors.elevated }]}
      />
      <Pressable accessibilityRole="button" accessibilityLabel="Save spin log" onPress={save} style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}>
        {saved ? <CheckCircle2 size={18} color={theme.colors.canvas} /> : <RotateCcw size={18} color={theme.colors.canvas} />}
        <Text variant="label" style={{ color: theme.colors.canvas }}>{saved ? "Saved to spin history" : "Save this spin"}</Text>
      </Pressable>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  fill: { flex: 1 },
  textureRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  texture: { flexGrow: 1, minWidth: 82, alignItems: "center", borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 10 },
  rescue: { gap: 7, borderRadius: 8, padding: 12 },
  rescueHeading: { flexDirection: "row", alignItems: "center", gap: 8 },
  counter: { flexDirection: "row", alignItems: "center", gap: 10, borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: 10 },
  counterButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  input: { minHeight: 82, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, textAlignVertical: "top" },
  saveButton: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 8 }
});
