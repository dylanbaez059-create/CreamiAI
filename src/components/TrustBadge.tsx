import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { useCreamiTheme } from "@/theme/ThemeProvider";

type TrustBadgeProps = {
  icon: LucideIcon;
  label: string;
  tone?: "primary" | "gold" | "berry";
};

export function TrustBadge({ icon: Icon, label, tone = "primary" }: TrustBadgeProps) {
  const theme = useCreamiTheme();
  const color = tone === "gold" ? theme.colors.gold : tone === "berry" ? theme.colors.berry : theme.colors.primary;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line }]}>
      <Icon size={14} color={color} />
      <Text variant="caption">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 17,
    paddingHorizontal: 11
  }
});
