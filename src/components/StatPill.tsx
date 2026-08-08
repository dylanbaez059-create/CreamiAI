import { StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { useCreamiTheme } from "@/theme/ThemeProvider";

type StatPillProps = {
  label: string;
  value: string;
};

export function StatPill({ label, value }: StatPillProps) {
  const theme = useCreamiTheme();
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.primarySoft }]}>
      <Text variant="label" style={{ color: theme.colors.primary }}>
        {label}
      </Text>
      <Text variant="section">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    minWidth: 94,
    borderRadius: 18,
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 12
  }
});
