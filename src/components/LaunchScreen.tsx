import { LinearGradient } from "expo-linear-gradient";
import { Sparkles } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { useCreamiTheme } from "@/theme/ThemeProvider";

export function LaunchScreen() {
  const theme = useCreamiTheme();

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.canvas }]}>
      <LinearGradient
        colors={theme.isDark ? ["#173229", "#101512"] : ["#E8F8EF", "#F8FAF6"]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.mark, { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.line }]}>
        <Sparkles size={34} color={theme.colors.primary} />
      </View>
      <Text variant="hero" style={styles.title}>
        CreamiAI
      </Text>
      <Text muted style={styles.copy}>
        Building your next perfect pint.
      </Text>
      <View style={[styles.bar, { backgroundColor: theme.colors.primarySoft }]}>
        <View style={[styles.fill, { backgroundColor: theme.colors.primary }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 28
  },
  mark: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 38
  },
  title: {
    textAlign: "center"
  },
  copy: {
    textAlign: "center"
  },
  bar: {
    width: 148,
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 10
  },
  fill: {
    width: "68%",
    height: "100%",
    borderRadius: 999
  }
});
