import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { Apple, ChevronRight, Dumbbell, Mail, Sparkles } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { useAuthSession } from "@/auth/AuthSessionProvider";
import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
import type { UserGoal } from "@/domain/user";
import { sendEmailMagicLink, signInWithProvider } from "@/services/auth/authClient";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { completeOnboarding, macroPresetForGoal } from "@/services/storage/userPreferences";
import { useCreamiTheme } from "@/theme/ThemeProvider";
import type { RootStackParamList } from "@/types/navigation";

const goals: UserGoal[] = ["Muscle gain", "Weight loss", "Maintenance", "Bulking", "Cutting"];

export function OnboardingScreen() {
  const theme = useCreamiTheme();
  const { mode, refreshSession } = useAuthSession();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [goal, setGoal] = useState<UserGoal>("Muscle gain");
  const [status, setStatus] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);

  useEffect(() => {
    if (mode === "cloud") {
      navigation.replace("Tabs");
    }
  }, [mode, navigation]);

  async function finish() {
    if (finishing) {
      return;
    }

    setFinishing(true);
    setStatus(null);
    try {
      await completeOnboarding({
        name: name.trim() || "Creami chef",
        goal,
        weightLbs: 148,
        premium: false,
        streakDays: 0,
        macros: macroPresetForGoal(goal)
      });
      await trackEvent("onboarding_completed", { goal });
      await refreshSession();
      navigation.replace("Tabs");
    } catch {
      setStatus("CreamiAI could not save your setup. Check available device storage and try again.");
      setFinishing(false);
    }
  }

  async function onEmail() {
    if (!email.trim()) {
      setStatus("Enter an email to send a sign-in link.");
      return;
    }

    try {
      const result = await sendEmailMagicLink(email.trim());
      setStatus(result.started ? "Magic link sent. Open it on this phone to finish signing in." : "Email login will activate after Supabase is configured.");
    } catch {
      setStatus("The sign-in email could not be sent. Check the address and connection, then try again.");
    }
  }

  async function onOAuth(provider: "apple" | "google") {
    try {
      const result = await signInWithProvider(provider);
      setStatus(result.started ? `${provider} sign-in started.` : "Cloud sign-in will activate after its provider is configured.");
    } catch {
      setStatus(`${provider} sign-in could not start. Try email sign-in instead.`);
    }
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <View style={[styles.mark, { backgroundColor: theme.colors.primarySoft }]}>
          <Sparkles size={30} color={theme.colors.primary} />
        </View>
        <Text variant="hero">CreamiAI</Text>
        <Text muted style={styles.center}>
          Your daily Ninja Creami companion for macros, fridge scans, grocery lists, and custom pints.
        </Text>
      </View>

      <GlassCard>
        <Text variant="section">Set your plan</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={theme.colors.muted} style={[styles.input, { color: theme.colors.ink, borderColor: theme.colors.line }]} />
        <View style={styles.goalGrid}>
          {goals.map((item) => {
            const active = item === goal;
            return (
              <Pressable key={item} onPress={() => setGoal(item)} accessibilityRole="radio" accessibilityState={{ checked: active }} style={[styles.goal, { backgroundColor: active ? theme.colors.primary : theme.colors.elevated, borderColor: theme.colors.line }]}>
                <Dumbbell size={16} color={active ? theme.colors.canvas : theme.colors.primary} />
                <Text variant="caption" style={{ color: active ? theme.colors.canvas : theme.colors.ink }}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </GlassCard>

      <GlassCard>
        <Text variant="section">Sign in</Text>
        <View style={styles.authRow}>
          <Pressable onPress={() => onOAuth("apple")} accessibilityRole="button" accessibilityLabel="Sign in with Apple" style={[styles.authButton, { backgroundColor: theme.colors.ink }]}>
            <Apple size={18} color={theme.colors.canvas} />
            <Text variant="label" style={{ color: theme.colors.canvas }}>
              Apple
            </Text>
          </Pressable>
          <Pressable onPress={() => onOAuth("google")} accessibilityRole="button" accessibilityLabel="Sign in with Google" style={[styles.authButton, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line, borderWidth: 1 }]}>
            <Text variant="label">Google</Text>
          </Pressable>
        </View>
        <View style={[styles.emailRow, { borderColor: theme.colors.line }]}>
          <Mail size={18} color={theme.colors.muted} />
          <TextInput value={email} onChangeText={setEmail} placeholder="Email login" placeholderTextColor={theme.colors.muted} style={[styles.emailInput, { color: theme.colors.ink }]} keyboardType="email-address" autoCapitalize="none" />
          <Pressable onPress={onEmail} accessibilityRole="button" accessibilityLabel="Send email sign-in link">
            <ChevronRight size={20} color={theme.colors.primary} />
          </Pressable>
        </View>
        {status && <Text muted>{status}</Text>}
      </GlassCard>

      <Pressable onPress={finish} disabled={finishing} accessibilityRole="button" accessibilityLabel="Start CreamiAI" accessibilityState={{ disabled: finishing, busy: finishing }} style={[styles.finish, { backgroundColor: theme.colors.primary, opacity: finishing ? 0.7 : 1 }]}>
        <Text variant="label" style={{ color: theme.colors.canvas }}>
          {finishing ? "Opening CreamiAI..." : "Start CreamiAI"}
        </Text>
        <ChevronRight size={18} color={theme.colors.canvas} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    gap: 10,
    paddingTop: 22
  },
  mark: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 34
  },
  center: {
    textAlign: "center"
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    fontFamily: "Inter_600SemiBold"
  },
  goalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9
  },
  goal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 17,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  authRow: {
    flexDirection: "row",
    gap: 10
  },
  authButton: {
    flex: 1,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 18
  },
  emailRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12
  },
  emailInput: {
    flex: 1,
    fontFamily: "Inter_600SemiBold"
  },
  finish: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 22
  }
});
