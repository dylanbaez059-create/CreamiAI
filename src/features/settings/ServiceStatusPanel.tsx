import { CheckCircle2, CircleAlert, Laptop, type LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import type { ServiceState } from "@/domain/serviceStatus";
import { getServiceStatuses } from "@/services/status/serviceStatus";
import { useCreamiTheme } from "@/theme/ThemeProvider";

export function ServiceStatusPanel() {
  const statuses = getServiceStatuses();

  return (
    <GlassCard>
      <SectionHeader title="Service readiness" subtitle="Local preview is honest about what is live, local, or missing." icon={Laptop} />
      <View style={styles.list}>
        {statuses.map((status) => (
          <StatusRow key={status.id} state={status.state} label={status.label} detail={status.detail} />
        ))}
      </View>
    </GlassCard>
  );
}

function StatusRow({ state, label, detail }: { state: ServiceState; label: string; detail: string }) {
  const theme = useCreamiTheme();
  const Icon: LucideIcon = state === "ready" ? CheckCircle2 : state === "local" ? Laptop : CircleAlert;
  const color = state === "ready" ? theme.colors.primary : state === "local" ? theme.colors.gold : theme.colors.berry;

  return (
    <View style={styles.row}>
      <Icon size={18} color={color} />
      <View style={styles.copy}>
        <Text>{label}</Text>
        <Text muted>{detail}</Text>
      </View>
      <Text variant="label" style={{ color }}>
        {state}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  copy: {
    flex: 1
  }
});
