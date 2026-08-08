import { Bell, Languages, Moon, Ruler, Snowflake, Type } from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet, Switch, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { Text } from "@/components/Text";
import type { AppSettings, CreamiMachineModel, LanguageCode, MeasurementSystem, ThemePreference } from "@/domain/settings";
import { PrivacyControlsPanel } from "@/features/settings/PrivacyControlsPanel";
import { ServiceStatusPanel } from "@/features/settings/ServiceStatusPanel";
import { SupportPanel } from "@/features/settings/SupportPanel";
import { AuthStatusCard } from "@/features/profile/AuthStatusCard";
import { t } from "@/i18n/strings";
import { useAppSettings } from "@/settings/AppSettingsProvider";
import { useCreamiTheme } from "@/theme/ThemeProvider";

const themeOptions: ThemePreference[] = ["system", "light", "dark"];
const languageOptions: LanguageCode[] = ["en", "es", "fr"];
const machineOptions: Array<{ value: CreamiMachineModel; label: string }> = [
  { value: "standard", label: "Standard 16 oz" },
  { value: "deluxe", label: "Deluxe 24 oz" }
];
const measurementOptions: Array<{ value: MeasurementSystem; label: string }> = [
  { value: "metric", label: "Metric" },
  { value: "imperial", label: "US units" }
];

export function SettingsScreen() {
  const theme = useCreamiTheme();
  const { settings, updateSettings } = useAppSettings();

  function update(next: AppSettings) {
    updateSettings(next);
  }

  return (
    <View style={styles.root}>
      <GlassCard>
        <View style={styles.row}>
          <Moon size={22} color={theme.colors.primary} />
          <View style={styles.fill}>
            <Text variant="section">{t(settings.language, "settings")}</Text>
            <Text muted>Theme, haptics, language, and comfort controls.</Text>
          </View>
        </View>
        <View style={styles.options}>
          {themeOptions.map((option) => (
            <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: settings.themePreference === option }} onPress={() => update({ ...settings, themePreference: option })} style={[styles.option, { backgroundColor: settings.themePreference === option ? theme.colors.primary : theme.colors.elevated }]}>
              <Text variant="caption" style={{ color: settings.themePreference === option ? theme.colors.canvas : theme.colors.ink }}>
                {option}
              </Text>
            </Pressable>
          ))}
        </View>
      </GlassCard>

      <GlassCard>
        <View style={styles.row}>
          <Languages size={22} color={theme.colors.gold} />
          <Text variant="section">{t(settings.language, "language")}</Text>
        </View>
        <View style={styles.options}>
          {languageOptions.map((option) => (
            <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: settings.language === option }} onPress={() => update({ ...settings, language: option })} style={[styles.option, { backgroundColor: settings.language === option ? theme.colors.primary : theme.colors.elevated }]}>
              <Text variant="caption" style={{ color: settings.language === option ? theme.colors.canvas : theme.colors.ink }}>
                {option.toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </View>
      </GlassCard>

      <GlassCard>
        <View style={styles.row}>
          <Snowflake size={22} color={theme.colors.primary} />
          <View style={styles.fill}>
            <Text variant="section">Your Creami</Text>
            <Text muted>Ingredient amounts scale to the tub you own.</Text>
          </View>
        </View>
        <SettingSegments options={machineOptions} value={settings.machineModel} onChange={(machineModel) => update({ ...settings, machineModel })} />
      </GlassCard>

      <GlassCard>
        <View style={styles.row}>
          <Ruler size={22} color={theme.colors.gold} />
          <View style={styles.fill}>
            <Text variant="section">Measurements</Text>
            <Text muted>Recipe weights and liquids convert automatically.</Text>
          </View>
        </View>
        <SettingSegments options={measurementOptions} value={settings.measurementSystem} onChange={(measurementSystem) => update({ ...settings, measurementSystem })} />
      </GlassCard>

      <SettingsToggle icon={<Type size={21} color={theme.colors.primary} />} label={t(settings.language, "accessibility")} description="Large text support across the app." value={settings.largeText} onValueChange={(largeText) => update({ ...settings, largeText })} />
      <SettingsToggle icon={<Type size={21} color={theme.colors.gold} />} label="Reduced motion" description="Keeps transitions and animated affordances calmer." value={settings.reduceMotion} onValueChange={(reduceMotion) => update({ ...settings, reduceMotion })} />
      <SettingsToggle icon={<Bell size={21} color={theme.colors.berry} />} label="Ingredient reminders" description="Alert before reviewed fridge ingredients expire." value={settings.expirationReminders} onValueChange={(expirationReminders) => update({ ...settings, expirationReminders })} />
      <SettingsToggle icon={<Bell size={21} color={theme.colors.gold} />} label={t(settings.language, "reminders")} description="Remind you about unfinished grocery items." value={settings.shoppingReminders} onValueChange={(shoppingReminders) => update({ ...settings, shoppingReminders })} />
      <SettingsToggle icon={<Bell size={21} color={theme.colors.primary} />} label="Haptics" description="Subtle touch feedback for saves, tabs, scanner modes, and generation." value={settings.haptics} onValueChange={(haptics) => update({ ...settings, haptics })} />
      <AuthStatusCard />
      <ServiceStatusPanel />
      <PrivacyControlsPanel />
      <SupportPanel />
    </View>
  );
}

function SettingsToggle({ icon, label, description, value, onValueChange }: { icon: React.ReactNode; label: string; description: string; value: boolean; onValueChange: (value: boolean) => void }) {
  return (
    <GlassCard>
      <View style={styles.row}>
        {icon}
        <View style={styles.fill}>
          <Text variant="section">{label}</Text>
          <Text muted>{description}</Text>
        </View>
        <Switch accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} value={value} onValueChange={onValueChange} />
      </View>
    </GlassCard>
  );
}

function SettingSegments<T extends string>({ options, value, onChange }: { options: Array<{ value: T; label: string }>; value: T; onChange: (value: T) => void }) {
  const theme = useCreamiTheme();
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={[styles.option, styles.flexOption, { backgroundColor: selected ? theme.colors.primary : theme.colors.elevated }]}
          >
            <Text variant="caption" style={{ color: selected ? theme.colors.canvas : theme.colors.ink }}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 14
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  fill: {
    flex: 1
  },
  options: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 12
  },
  option: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 9
  },
  flexOption: {
    flex: 1,
    alignItems: "center"
  }
});
