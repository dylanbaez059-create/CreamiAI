import type { LanguageCode } from "@/domain/settings";

const strings = {
  en: {
    settings: "Settings",
    accessibility: "Accessibility",
    language: "Language",
    reminders: "Reminders"
  },
  es: {
    settings: "Ajustes",
    accessibility: "Accesibilidad",
    language: "Idioma",
    reminders: "Recordatorios"
  },
  fr: {
    settings: "Reglages",
    accessibility: "Accessibilite",
    language: "Langue",
    reminders: "Rappels"
  }
};

export function t(language: LanguageCode, key: keyof typeof strings.en) {
  return strings[language][key];
}
