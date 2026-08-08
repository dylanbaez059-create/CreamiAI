import { Download, ShieldCheck, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import type { PrivacyExport } from "@/domain/privacy";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { buildPrivacyExport, requestAccountDeletion } from "@/services/privacy/privacyControls";
import { useCreamiTheme } from "@/theme/ThemeProvider";

export function PrivacyControlsPanel() {
  const theme = useCreamiTheme();
  const [exportPreview, setExportPreview] = useState<PrivacyExport | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function onExport() {
    const next = await buildPrivacyExport();
    setExportPreview(next);
    setStatus("Local export preview generated on this device.");
    await trackEvent("privacy_export_requested", { offlineRecipeCount: next.offlineRecipes.length });
  }

  async function onDelete() {
    const result = await requestAccountDeletion();
    setStatus(result.detail);
    await trackEvent("account_deletion_requested", { localCleared: result.localCleared, cloudRequested: result.cloudRequested });
  }

  return (
    <GlassCard>
      <SectionHeader title="Privacy controls" subtitle="Export local data, request deletion, and keep cloud actions transparent." icon={ShieldCheck} />
      <View style={styles.actions}>
        <Pressable onPress={onExport} style={[styles.action, { backgroundColor: theme.colors.primary }]}>
          <Download size={17} color={theme.colors.canvas} />
          <Text variant="label" style={{ color: theme.colors.canvas }}>
            Export data
          </Text>
        </Pressable>
        <Pressable onPress={onDelete} style={[styles.action, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line, borderWidth: 1 }]}>
          <Trash2 size={17} color={theme.colors.berry} />
          <Text variant="label" style={{ color: theme.colors.berry }}>
            Delete request
          </Text>
        </Pressable>
      </View>
      {status ? <Text muted>{status}</Text> : null}
      {exportPreview ? (
        <View style={[styles.preview, { borderColor: theme.colors.line }]}>
          <Text variant="label" muted>
            Export preview
          </Text>
          <Text>{exportPreview.offlineRecipes.length} offline recipes</Text>
          <Text muted>{exportPreview.notes[0]}</Text>
        </View>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    gap: 10
  },
  action: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 17
  },
  preview: {
    borderWidth: 1,
    borderRadius: 18,
    gap: 5,
    padding: 12
  }
});
