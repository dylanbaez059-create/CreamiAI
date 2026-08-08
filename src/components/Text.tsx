import type { PropsWithChildren } from "react";
import { StyleSheet, Text as RNText, type TextProps as RNTextProps } from "react-native";

import { useCreamiTheme } from "@/theme/ThemeProvider";

type Variant = "hero" | "title" | "section" | "body" | "caption" | "label";

type TextProps = PropsWithChildren<RNTextProps & { variant?: Variant; muted?: boolean }>;

export function Text({ children, variant = "body", muted, style, ...props }: TextProps) {
  const theme = useCreamiTheme();
  return (
    <RNText
      {...props}
      style={[
        styles.base,
        styles[variant],
        {
          color: muted ? theme.colors.muted : theme.colors.ink,
          fontSize: styles[variant].fontSize * theme.textScale,
          lineHeight: styles[variant].lineHeight * theme.textScale
        },
        style
      ]}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: "Inter_500Medium",
    letterSpacing: 0
  },
  hero: {
    fontFamily: "Inter_800ExtraBold",
    fontSize: 36,
    lineHeight: 40
  },
  title: {
    fontFamily: "Inter_800ExtraBold",
    fontSize: 28,
    lineHeight: 34
  },
  section: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    lineHeight: 25
  },
  body: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    lineHeight: 21
  },
  caption: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    lineHeight: 16
  },
  label: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    lineHeight: 14,
    textTransform: "uppercase"
  }
});
