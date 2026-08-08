import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { useCreamiTheme } from "@/theme/ThemeProvider";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
};

export function SectionHeader({ title, subtitle, icon: Icon }: SectionHeaderProps) {
  const theme = useCreamiTheme();

  return (
    <View style={styles.root}>
      <View style={styles.copy}>
        <Text variant="section">{title}</Text>
        {subtitle ? <Text muted>{subtitle}</Text> : null}
      </View>
      {Icon ? (
        <View style={[styles.icon, { backgroundColor: theme.colors.primarySoft }]}>
          <Icon size={18} color={theme.colors.primary} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14
  },
  copy: {
    flex: 1,
    gap: 3
  },
  icon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19
  }
});
