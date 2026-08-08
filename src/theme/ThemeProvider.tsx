import { createContext, PropsWithChildren, useContext, useMemo } from "react";
import type { ColorSchemeName } from "react-native";

import { useAppSettings } from "@/settings/AppSettingsProvider";
import { darkColors, lightColors, radii, spacing } from "@/theme/tokens";

type CreamiTheme = {
  isDark: boolean;
  colors: typeof lightColors;
  spacing: typeof spacing;
  radii: typeof radii;
  textScale: number;
  reduceMotion: boolean;
  haptics: boolean;
};

const ThemeContext = createContext<CreamiTheme | null>(null);

export function ThemeProvider({ children, scheme }: PropsWithChildren<{ scheme: ColorSchemeName }>) {
  const { settings } = useAppSettings();
  const value = useMemo<CreamiTheme>(() => {
    const effectiveScheme = settings.themePreference === "system" ? scheme : settings.themePreference;
    const isDark = effectiveScheme === "dark";
    return {
      isDark,
      colors: isDark ? darkColors : lightColors,
      spacing,
      radii,
      textScale: settings.largeText ? 1.12 : 1,
      reduceMotion: settings.reduceMotion,
      haptics: settings.haptics
    };
  }, [scheme, settings.haptics, settings.largeText, settings.reduceMotion, settings.themePreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useCreamiTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error("useCreamiTheme must be used inside ThemeProvider");
  }
  return theme;
}
