import { BlurView } from "expo-blur";
import type { PropsWithChildren } from "react";
import { Platform, StyleSheet, View, type ViewStyle } from "react-native";

import { useCreamiTheme } from "@/theme/ThemeProvider";

type GlassCardProps = PropsWithChildren<{
  style?: ViewStyle;
}>;

export function GlassCard({ children, style }: GlassCardProps) {
  const theme = useCreamiTheme();

  return (
    <View style={[styles.shadow, style]}>
      <BlurView intensity={Platform.OS === "ios" ? 34 : 70} tint={theme.isDark ? "dark" : "light"} style={[styles.card, { borderColor: theme.colors.line }]}>
        {children}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 22,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 }
  },
  card: {
    overflow: "hidden",
    borderRadius: 22,
    borderWidth: 1,
    padding: 18
  }
});
