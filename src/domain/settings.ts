export type ThemePreference = "system" | "light" | "dark";
export type LanguageCode = "en" | "es" | "fr";
export type CreamiMachineModel = "standard" | "deluxe";
export type MeasurementSystem = "metric" | "imperial";

export type AppSettings = {
  themePreference: ThemePreference;
  language: LanguageCode;
  largeText: boolean;
  haptics: boolean;
  shoppingReminders: boolean;
  expirationReminders: boolean;
  reduceMotion: boolean;
  machineModel: CreamiMachineModel;
  measurementSystem: MeasurementSystem;
};
