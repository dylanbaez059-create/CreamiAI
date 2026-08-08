import { FileText, HelpCircle, Mail, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import { Linking, Pressable, StyleSheet, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { env } from "@/config/env";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { useCreamiTheme } from "@/theme/ThemeProvider";

export function SupportPanel() {
  const theme = useCreamiTheme();
  const [status, setStatus] = useState<string | null>(null);
  const supportReady = isSupportConfigured(env.supportContact);
  const privacyReady = isConfigured(env.privacyPolicyUrl);
  const termsReady = isConfigured(env.termsUrl);

  async function openSupport() {
    if (!supportReady) {
      setStatus("Add a real support email or URL before official store launch.");
      return;
    }

    const url = buildSupportUrl(env.supportContact);
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      setStatus("This device could not open the configured support contact.");
      return;
    }

    await trackEvent("support_opened", { configured: true });
    await Linking.openURL(url);
  }

  async function openUrl(label: "privacy policy" | "terms", url: string) {
    if (!isConfigured(url)) {
      setStatus(`Add a real ${label} URL before official store launch.`);
      return;
    }

    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      setStatus(`This device could not open the configured ${label} URL.`);
      return;
    }

    await trackEvent("legal_link_opened", { link: label });
    await Linking.openURL(url);
  }

  return (
    <GlassCard>
      <SectionHeader title="Support and legal" subtitle="Store review and customers need clear help, privacy, and subscription terms." icon={HelpCircle} />
      <View style={styles.row}>
        <Mail size={20} color={supportReady ? theme.colors.primary : theme.colors.gold} />
        <View style={styles.copy}>
          <Text>{supportReady ? "Contact CreamiAI support" : "Support contact required"}</Text>
          <Text muted>{supportReady ? env.supportContact : "Set EXPO_PUBLIC_SUPPORT_CONTACT before launch."}</Text>
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open CreamiAI support" onPress={openSupport} style={[styles.button, { backgroundColor: supportReady ? theme.colors.primary : theme.colors.elevated, borderColor: theme.colors.line }]}>
        <Text variant="label" style={{ color: supportReady ? theme.colors.canvas : theme.colors.ink }}>
          {supportReady ? "Open support" : "Support not configured"}
        </Text>
      </Pressable>
      <View style={styles.linkRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Open CreamiAI privacy policy" onPress={() => openUrl("privacy policy", env.privacyPolicyUrl)} style={[styles.linkButton, { borderColor: theme.colors.line }]}>
          <ShieldCheck size={16} color={privacyReady ? theme.colors.primary : theme.colors.gold} />
          <Text variant="label" style={{ color: privacyReady ? theme.colors.primary : theme.colors.ink }}>
            Privacy Policy
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Open CreamiAI terms" onPress={() => openUrl("terms", env.termsUrl)} style={[styles.linkButton, { borderColor: theme.colors.line }]}>
          <FileText size={16} color={termsReady ? theme.colors.primary : theme.colors.gold} />
          <Text variant="label" style={{ color: termsReady ? theme.colors.primary : theme.colors.ink }}>
            Terms
          </Text>
        </Pressable>
      </View>
      {status ? <Text muted>{status}</Text> : null}
    </GlassCard>
  );
}

function isSupportConfigured(contact: string) {
  return isConfigured(contact);
}

function isConfigured(contact: string) {
  return Boolean(contact) && !contact.includes("REPLACE_WITH");
}

function buildSupportUrl(contact: string) {
  if (contact.startsWith("http://") || contact.startsWith("https://") || contact.startsWith("mailto:")) {
    return contact;
  }

  return `mailto:${contact}`;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  copy: {
    flex: 1
  },
  button: {
    alignItems: "center",
    borderRadius: 17,
    borderWidth: 1,
    paddingVertical: 12
  },
  linkRow: {
    flexDirection: "row",
    gap: 10
  },
  linkButton: {
    flex: 1,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 16,
    borderWidth: 1
  }
});
