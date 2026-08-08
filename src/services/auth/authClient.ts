import { Linking } from "react-native";

import { supabase } from "@/services/cloud/supabaseClient";

export type AuthProvider = "apple" | "google" | "email";

const authRedirectUrl = "creamiai://auth/callback";

export async function signInWithProvider(provider: Exclude<AuthProvider, "email">) {
  if (!supabase) {
    return { started: false, reason: "Supabase not configured" as const };
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: authRedirectUrl,
      skipBrowserRedirect: true
    }
  });

  if (error) {
    throw error;
  }

  if (!data.url) {
    return { started: false, reason: "OAuth provider did not return a sign-in URL" as const };
  }

  await Linking.openURL(data.url);
  return { started: true as const };
}

export async function sendEmailMagicLink(email: string) {
  if (!supabase) {
    return { started: false, reason: "Supabase not configured" as const };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: authRedirectUrl }
  });
  if (error) {
    throw error;
  }

  return { started: true as const };
}

export async function consumeAuthCallback(url: string) {
  if (!supabase || !url.startsWith(authRedirectUrl)) {
    return false;
  }

  const queryStart = url.indexOf("?");
  const fragmentStart = url.indexOf("#");
  const queryParams = queryStart >= 0 ? url.slice(queryStart + 1).split("#", 1)[0] : "";
  const fragmentParams = fragmentStart >= 0 ? url.slice(fragmentStart + 1) : "";
  const rawParams = [queryParams, fragmentParams].filter(Boolean).join("&");
  const params = new globalThis.URLSearchParams(rawParams);
  const code = params.get("code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      throw error;
    }
    return true;
  }

  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    if (error) {
      throw error;
    }
    return true;
  }

  return false;
}

export async function signOutFromCloud() {
  if (!supabase) {
    return { signedOut: false, reason: "Supabase not configured" as const };
  }

  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }

  return { signedOut: true as const };
}
