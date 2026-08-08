import { createContext, type PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";

import type { AppSettings } from "@/domain/settings";
import { defaultSettings, getSettings, saveSettings } from "@/services/storage/settingsStorage";

type AppSettingsContextValue = {
  settings: AppSettings;
  ready: boolean;
  updateSettings: (settings: AppSettings) => void;
};

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

export function AppSettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState(defaultSettings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getSettings()
      .then(setSettings)
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<AppSettingsContextValue>(
    () => ({
      settings,
      ready,
      updateSettings: (next) => {
        setSettings(next);
        saveSettings(next).catch(() => undefined);
      }
    }),
    [ready, settings]
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);
  if (!context) {
    throw new Error("useAppSettings must be used inside AppSettingsProvider");
  }
  return context;
}
