import { StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { useCreamiTheme } from "@/theme/ThemeProvider";

type ProgressBarProps = {
  label: string;
  value: number;
  max: number;
  suffix?: string;
};

export function ProgressBar({ label, value, max, suffix = "" }: ProgressBarProps) {
  const theme = useCreamiTheme();
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text>{label}</Text>
        <Text muted>
          {value}
          {suffix} / {max}
          {suffix}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.colors.primarySoft }]}>
        <View style={[styles.fill, { width: `${percent}%`, backgroundColor: theme.colors.primary }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 8
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12
  },
  track: {
    height: 9,
    borderRadius: 999,
    overflow: "hidden"
  },
  fill: {
    height: "100%",
    borderRadius: 999
  }
});
