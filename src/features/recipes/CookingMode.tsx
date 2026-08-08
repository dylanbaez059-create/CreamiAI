import { Bell, Check, ChevronRight, TimerReset } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { GlassCard } from "@/components/GlassCard";
import { Text } from "@/components/Text";
import type { CookingSession } from "@/domain/cooking";
import type { Recipe } from "@/domain/recipe";
import { scheduleSpinReminder } from "@/services/notifications/reminders";
import { buildDetailedCreamiSteps } from "@/services/recipes/detailedInstructions";
import { formatIngredientAmount } from "@/services/recipes/recipeScaling";
import { getCookingSession, saveCookingSession } from "@/services/storage/cookingSessions";
import { useAppSettings } from "@/settings/AppSettingsProvider";
import { useCreamiTheme } from "@/theme/ThemeProvider";

type CookingModeProps = {
  recipe: Recipe;
};

export function CookingMode({ recipe }: CookingModeProps) {
  const theme = useCreamiTheme();
  const { settings } = useAppSettings();
  const [session, setSession] = useState<CookingSession>(() => ({
    recipeId: recipe.id,
    activeStepIndex: 0,
    completedStepIds: [],
    timers: [
      {
        id: "sit",
        label: "Counter rest",
        durationSeconds: 8 * 60,
        remainingSeconds: 8 * 60,
        running: false
      }
    ]
  }));
  const [reminderStatus, setReminderStatus] = useState<string | null>(null);
  const detailedSteps = useMemo(
    () => buildDetailedCreamiSteps(recipe, (amount) => formatIngredientAmount(amount, settings.machineModel, settings.measurementSystem)),
    [recipe, settings.machineModel, settings.measurementSystem]
  );
  const activeStep = detailedSteps[session.activeStepIndex] ?? "Ready to serve.";

  useEffect(() => {
    getCookingSession(recipe.id).then((saved) => {
      if (saved) {
        setSession(saved);
      }
    });
  }, [recipe.id]);

  useEffect(() => {
    saveCookingSession(session).catch(() => undefined);
  }, [session]);

  const progress = useMemo(() => {
    return Math.round((Math.min(session.completedStepIds.length, detailedSteps.length) / detailedSteps.length) * 100);
  }, [detailedSteps.length, session.completedStepIds.length]);

  function completeStep() {
    const stepId = `${recipe.id}-${session.activeStepIndex}`;
    setSession((current) => ({
      ...current,
      activeStepIndex: Math.min(detailedSteps.length, current.activeStepIndex + 1),
      completedStepIds: current.completedStepIds.includes(stepId) ? current.completedStepIds : [...current.completedStepIds, stepId]
    }));
  }

  function toggleTimer() {
    setSession((current) => ({
      ...current,
      timers: current.timers.map((timer) => (timer.id === "sit" ? { ...timer, running: !timer.running } : timer))
    }));
  }

  async function createFreezeReminder() {
    const reminderId = await scheduleSpinReminder(recipe.title, recipe.freezeHours).catch(() => null);
    setReminderStatus(reminderId
      ? "Freeze reminder scheduled."
      : "Reminders require notification permission and an installed CreamiAI preview build.");
  }

  const timer = session.timers[0];

  return (
    <GlassCard>
      <View style={styles.header}>
        <View style={styles.fill}>
          <Text variant="section">Cooking mode</Text>
          <Text muted>{progress}% complete - large text step-by-step flow</Text>
        </View>
        <View style={[styles.progress, { backgroundColor: theme.colors.primarySoft }]}>
          <Text variant="label" style={{ color: theme.colors.primary }}>
            {progress}%
          </Text>
        </View>
      </View>

      <View style={[styles.stepCard, { backgroundColor: theme.colors.elevated }]}>
        <Text variant="label" muted>
          Step {Math.min(session.activeStepIndex + 1, detailedSteps.length)} of {detailedSteps.length}
        </Text>
        <Text variant="section">{activeStep}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={completeStep}
          accessibilityRole="button"
          accessibilityLabel="Mark cooking step done"
          accessibilityHint="Moves cooking mode to the next recipe step."
          style={[styles.primaryAction, { backgroundColor: theme.colors.primary }]}
        >
          <Check size={18} color={theme.colors.canvas} />
          <Text variant="label" style={{ color: theme.colors.canvas }}>
            Done
          </Text>
        </Pressable>
        <Pressable
          onPress={createFreezeReminder}
          accessibilityRole="button"
          accessibilityLabel="Schedule freeze reminder"
          style={[styles.secondaryAction, { borderColor: theme.colors.line }]}
        >
          <Bell size={18} color={theme.colors.primary} />
          <Text variant="label">Freeze reminder</Text>
        </Pressable>
      </View>
      {reminderStatus ? <Text muted>{reminderStatus}</Text> : null}

      <View style={[styles.timer, { borderColor: theme.colors.line }]}>
        <TimerReset size={18} color={theme.colors.gold} />
        <View style={styles.fill}>
          <Text>{timer.label}</Text>
          <Text muted>{Math.floor(timer.remainingSeconds / 60)} minutes before first spin</Text>
        </View>
        <Pressable onPress={toggleTimer} style={styles.timerButton}>
          <Text variant="label" style={{ color: theme.colors.primary }}>
            {timer.running ? "Pause" : "Start"}
          </Text>
          <ChevronRight size={16} color={theme.colors.primary} />
        </Pressable>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  fill: {
    flex: 1
  },
  progress: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  stepCard: {
    borderRadius: 18,
    gap: 6,
    padding: 16
  },
  actions: {
    flexDirection: "row",
    gap: 10
  },
  primaryAction: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 17
  },
  secondaryAction: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 17
  },
  timer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12
  },
  timerButton: {
    flexDirection: "row",
    alignItems: "center"
  }
});
