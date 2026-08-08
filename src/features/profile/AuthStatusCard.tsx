import { Cloud, CloudOff, LogOut, RefreshCcw, ShieldCheck } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { GlassCard } from "@/components/GlassCard";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import { useCreamiTheme } from "@/theme/ThemeProvider";

export function AuthStatusCard() {
  const theme = useCreamiTheme();
  const { mode, email, cloudConfigured, lastCheckedAt, error, refreshSession, signOut } = useAuthSession();
  const cloudReady = mode === "cloud";
  const title = cloudReady ? "Cloud account active" : mode === "local" ? "Local profile active" : "Account ready";
  const description = cloudReady
    ? `Signed in${email ? ` as ${email}` : ""}. Saves, fridge items, and recipe history can sync.`
    : cloudConfigured
      ? "Supabase is configured. Sign in to sync profile, saved recipes, and grocery data across devices."
      : "Your plan is saved on this device. Cloud sign-in appears after Supabase auth is configured.";

  return (
    <GlassCard>
      <View style={styles.header}>
        <View style={[styles.iconWell, { backgroundColor: cloudReady ? theme.colors.primarySoft : theme.colors.elevated }]}>
          {cloudReady ? <Cloud size={23} color={theme.colors.primary} /> : <CloudOff size={23} color={theme.colors.gold} />}
        </View>
        <View style={styles.copy}>
          <Text variant="section">{title}</Text>
          <Text muted>{description}</Text>
        </View>
      </View>
      <View style={styles.badges}>
        <TrustBadge icon={ShieldCheck} label={cloudReady ? "Encrypted cloud session" : "Private local mode"} />
        <TrustBadge icon={cloudReady ? Cloud : CloudOff} label={cloudConfigured ? "Sync available" : "Cloud setup pending"} tone="gold" />
      </View>
      {error && <Text muted>{error}</Text>}
      <View style={styles.actions}>
        <Pressable onPress={refreshSession} style={[styles.action, { borderColor: theme.colors.line }]}>
          <RefreshCcw size={16} color={theme.colors.primary} />
          <Text variant="caption">Refresh</Text>
        </Pressable>
        {cloudReady && (
          <Pressable onPress={signOut} style={[styles.action, { borderColor: theme.colors.line }]}>
            <LogOut size={16} color={theme.colors.danger} />
            <Text variant="caption">Sign out</Text>
          </Pressable>
        )}
      </View>
      {lastCheckedAt && <Text variant="caption" muted>Checked {new Date(lastCheckedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</Text>}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    gap: 12
  },
  iconWell: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18
  },
  copy: {
    flex: 1,
    gap: 4
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  actions: {
    flexDirection: "row",
    gap: 8
  },
  action: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12
  }
});
