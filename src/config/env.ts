import Constants from "expo-constants";

type ExtraConfig = {
  appEnv?: string;
  ollamaBaseUrl?: string;
  ollamaModel?: string;
  aiProxyUrl?: string;
  recipeImportProxyUrl?: string;
  smartScannerProxyUrl?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  revenueCatAppleKey?: string;
  revenueCatGoogleKey?: string;
  supportContact?: string;
  privacyPolicyUrl?: string;
  termsUrl?: string;
  ownerPreview?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as ExtraConfig;

export const env = {
  appEnv: process.env.EXPO_PUBLIC_APP_ENV ?? extra.appEnv ?? "development",
  ollamaBaseUrl: process.env.EXPO_PUBLIC_OLLAMA_BASE_URL ?? extra.ollamaBaseUrl ?? "http://localhost:11434",
  ollamaModel: process.env.EXPO_PUBLIC_OLLAMA_MODEL ?? extra.ollamaModel ?? "llama3.1",
  aiProxyUrl: process.env.EXPO_PUBLIC_AI_PROXY_URL ?? extra.aiProxyUrl ?? "",
  recipeImportProxyUrl: process.env.EXPO_PUBLIC_RECIPE_IMPORT_PROXY_URL ?? extra.recipeImportProxyUrl ?? "",
  smartScannerProxyUrl: process.env.EXPO_PUBLIC_SMART_SCANNER_PROXY_URL ?? extra.smartScannerProxyUrl ?? "",
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? extra.supabaseUrl ?? "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? extra.supabaseAnonKey ?? "",
  revenueCatAppleKey: process.env.EXPO_PUBLIC_REVENUECAT_APPLE_KEY ?? extra.revenueCatAppleKey ?? "",
  revenueCatGoogleKey: process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_KEY ?? extra.revenueCatGoogleKey ?? "",
  supportContact: process.env.EXPO_PUBLIC_SUPPORT_CONTACT ?? extra.supportContact ?? "REPLACE_WITH_SUPPORT_EMAIL_OR_URL",
  privacyPolicyUrl: process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL ?? extra.privacyPolicyUrl ?? "REPLACE_WITH_PUBLIC_PRIVACY_POLICY_URL",
  termsUrl: process.env.EXPO_PUBLIC_TERMS_URL ?? extra.termsUrl ?? "REPLACE_WITH_PUBLIC_TERMS_URL",
  ownerPreview: process.env.EXPO_PUBLIC_OWNER_PREVIEW ?? extra.ownerPreview ?? "false"
};

export function isProductionApp() {
  return env.appEnv === "production";
}

export function isOwnerPreviewEnabled() {
  return __DEV__ && !isProductionApp() && env.ownerPreview === "true";
}
