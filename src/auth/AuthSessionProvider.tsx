import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Linking } from "react-native";

import type { AuthSessionState } from "@/domain/auth";
import type { CreamiUser } from "@/domain/user";
import { consumeAuthCallback } from "@/services/auth/authClient";
import { flushRecipeSubmissions } from "@/services/cloud/submissionSync";
import { supabase } from "@/services/cloud/supabaseClient";
import { getSavedUser, macroPresetForGoal } from "@/services/storage/userPreferences";

const defaultState: AuthSessionState = {
  mode: "loading",
  profile: null,
  cloudConfigured: Boolean(supabase)
};

type AuthSessionContextValue = AuthSessionState & {
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthSessionState>(defaultState);

  const buildState = useCallback(async (session?: Session | null): Promise<AuthSessionState> => {
    const savedUser = await getSavedUser();
    const sessionUser = session?.user;
    const metadataName = typeof sessionUser?.user_metadata?.name === "string" ? sessionUser.user_metadata.name : undefined;
    const cloudProfile = sessionUser && supabase ? await getCloudProfile(sessionUser.id) : null;
    const profile: CreamiUser | null = cloudProfile ?? savedUser ?? (sessionUser ? {
      name: metadataName ?? sessionUser.email?.split("@")[0] ?? "Creami chef",
      goal: "Maintenance",
      weightLbs: 0,
      macros: macroPresetForGoal("Maintenance"),
      premium: false,
      streakDays: 0
    } : null);

    return {
      mode: sessionUser ? "cloud" : profile ? "local" : "signedOut",
      profile,
      email: sessionUser?.email,
      cloudUserId: sessionUser?.id,
      cloudConfigured: Boolean(supabase),
      lastCheckedAt: new Date().toISOString()
    };
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      if (supabase) {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          throw error;
        }
        setState(await buildState(data.session));
        return;
      }

      setState(await buildState(null));
    } catch {
      const fallback = await buildState(null);
      setState({
        ...fallback,
        error: "Account status could not be refreshed. Local profile data remains available."
      });
    }
  }, [buildState]);

  const signOut = useCallback(async () => {
    try {
      if (supabase) {
        const { error } = await supabase.auth.signOut();
        if (error) {
          throw error;
        }
      }
      await refreshSession();
    } catch {
      setState((current) => ({
        ...current,
        error: "Sign-out could not be completed. Check connection and try again."
      }));
    }
  }, [refreshSession]);

  useEffect(() => {
    refreshSession();

    if (!supabase) {
      return undefined;
    }

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      buildState(session)
        .then(setState)
        .catch(() => setState((current) => ({
          ...current,
          error: "Account status changed, but the local profile could not be refreshed."
        })));
    });

    return () => data.subscription.unsubscribe();
  }, [buildState, refreshSession]);

  useEffect(() => {
    if (!supabase) {
      return undefined;
    }

    const handleUrl = async (url: string) => {
      try {
        if (await consumeAuthCallback(url)) {
          await refreshSession();
        }
      } catch {
        setState((current) => ({
          ...current,
          error: "The sign-in link could not be completed. Request a new email link and try again."
        }));
      }
    };

    Linking.getInitialURL().then((url) => {
      if (url) {
        handleUrl(url);
      }
    });
    const subscription = Linking.addEventListener("url", ({ url }) => handleUrl(url));
    return () => subscription.remove();
  }, [refreshSession]);

  useEffect(() => {
    if (state.cloudUserId) {
      flushRecipeSubmissions(state.cloudUserId).catch(() => undefined);
    }
  }, [state.cloudUserId]);

  const value = useMemo<AuthSessionContextValue>(() => ({
    ...state,
    refreshSession,
    signOut
  }), [refreshSession, signOut, state]);

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession() {
  const value = useContext(AuthSessionContext);
  if (!value) {
    throw new Error("useAuthSession must be used inside AuthSessionProvider");
  }
  return value;
}

async function getCloudProfile(userId: string): Promise<CreamiUser | null> {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, goal, weight_lbs, macro_targets, premium, streak_days")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const goal = typeof data.goal === "string" ? data.goal : "Maintenance";
  return {
    name: typeof data.display_name === "string" ? data.display_name : "Creami chef",
    goal: goal as CreamiUser["goal"],
    weightLbs: Number(data.weight_lbs ?? 0),
    macros: typeof data.macro_targets === "object" && data.macro_targets ? data.macro_targets as CreamiUser["macros"] : macroPresetForGoal(goal as CreamiUser["goal"]),
    premium: Boolean(data.premium),
    streakDays: Number(data.streak_days ?? 0)
  };
}
