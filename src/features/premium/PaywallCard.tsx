import { CheckCircle2, Crown, ScanLine, Sparkles, Zap } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { GlassCard } from "@/components/GlassCard";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import { premiumPlan } from "@/domain/subscription";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { getPremiumEntitlementState } from "@/services/status/serviceStatus";
import { setCachedPremiumEntitlement, usePremiumEntitlement } from "@/services/subscriptions/premiumEntitlement";
import { purchasePremiumMonthly, purchasePremiumYearly, restorePremiumPurchases } from "@/services/subscriptions/revenueCat";
import { useCreamiTheme } from "@/theme/ThemeProvider";

const features = [
  { label: "Unlimited AI recipes", icon: Sparkles },
  { label: "Smart Fridge scans", icon: ScanLine },
  { label: "Macro and meal planner", icon: Zap }
];

export function PaywallCard() {
  const theme = useCreamiTheme();
  const { cloudUserId } = useAuthSession();
  const serviceEntitlement = getPremiumEntitlementState();
  const browserPreview = Platform.OS === "web";
  const entitlement = usePremiumEntitlement(cloudUserId);
  const [status, setStatus] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"monthly" | "yearly" | "restore" | null>(null);
  const ctaScale = useSharedValue(1);
  const ctaStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ctaScale.value }]
  }));

  async function startPurchase(period: "monthly" | "yearly") {
    if (busyAction) {
      return;
    }

    setBusyAction(period);
    setStatus(`Opening ${period} Premium checkout...`);
    if (theme.haptics) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    }
    try {
      await trackEvent("premium_cta_tapped", { source: serviceEntitlement.source, active: entitlement.active, period });
      const result = period === "monthly" ? await purchasePremiumMonthly(cloudUserId) : await purchasePremiumYearly(cloudUserId);
      if (result.ok) {
        await setCachedPremiumEntitlement(result.active);
      }
      setStatus(result.ok ? (result.active ? "Premium is active." : "Purchase completed, entitlement is still updating.") : result.reason);
    } catch {
      setStatus("The store checkout did not open. Premium was not granted and no payment was recorded.");
    } finally {
      setBusyAction(null);
    }
  }

  async function restore() {
    if (busyAction) {
      return;
    }

    setBusyAction("restore");
    setStatus("Restoring purchases...");
    if (theme.haptics) {
      Haptics.selectionAsync().catch(() => undefined);
    }
    try {
      const result = await restorePremiumPurchases(cloudUserId);
      if (result.ok) {
        await setCachedPremiumEntitlement(result.active);
      }
      setStatus(result.ok ? (result.active ? "Premium restored." : "No active Premium purchase found.") : result.reason);
    } catch {
      setStatus("Restore failed. Check RevenueCat setup and try again.");
    } finally {
      setBusyAction(null);
    }
  }

  function pressIn() {
    if (!theme.reduceMotion) {
      ctaScale.value = withSpring(0.98, { damping: 18, stiffness: 220 });
    }
  }

  function pressOut() {
    if (!theme.reduceMotion) {
      ctaScale.value = withSpring(1, { damping: 18, stiffness: 220 });
    }
  }

  return (
    <GlassCard>
      <View style={styles.header}>
        <Crown size={24} color={theme.colors.gold} />
        <View style={styles.fill}>
          <Text variant="section">CreamiAI Premium</Text>
          <Text muted>{premiumPlan.smartFridgePriceLabel} for Smart Fridge scans, AI recipes, planning, and sync.</Text>
          <Text variant="caption" muted>
            Free trial availability is controlled by Apple or Google. Checkout is handled through RevenueCat; CreamiAI does not store card numbers.
          </Text>
        </View>
      </View>
      <View style={styles.badges}>
        <TrustBadge icon={CheckCircle2} label={entitlement.active ? "Premium active" : "Premium locked"} tone={entitlement.active ? "primary" : "gold"} />
        <TrustBadge icon={Crown} label={serviceEntitlement.source === "revenuecat" ? "Store checkout ready" : "Installed app required"} tone="gold" />
      </View>
      {features.map((feature) => {
        const Icon = feature.icon;
        return (
          <View key={feature.label} style={styles.feature}>
            <Icon size={17} color={theme.colors.primary} />
            <Text>{feature.label}</Text>
          </View>
        );
      })}
      <View style={styles.prices}>
        <View style={[styles.price, { borderColor: theme.colors.line }]}>
          <Text variant="label" muted>
            Monthly
          </Text>
          <Text variant="section">{premiumPlan.monthlyPriceLabel}</Text>
          <Text muted>{premiumPlan.monthlyPeriodLabel}</Text>
        </View>
        <View style={[styles.price, { borderColor: theme.colors.primary, backgroundColor: theme.colors.primarySoft }]}>
          <Text variant="label" style={{ color: theme.colors.primary }}>
            Yearly
          </Text>
          <Text variant="section">{premiumPlan.yearlyPriceLabel}</Text>
          <Text muted>{premiumPlan.yearlyPeriodLabel}</Text>
        </View>
      </View>
      {browserPreview ? (
        <View style={[styles.browserNotice, { borderColor: theme.colors.line, backgroundColor: theme.colors.elevated }]}>
          <Text variant="label">Subscribe in the Android app</Text>
          <Text muted>Google Play displays the secure credit/debit payment sheet after installation. CreamiAI never receives or stores card numbers.</Text>
        </View>
      ) : !cloudUserId ? (
        <Text muted>Sign in before subscribing so the store purchase and Premium access stay attached to your account.</Text>
      ) : null}
      {status && <Text muted>{status}</Text>}
      {!browserPreview && (
        <>
          <Animated.View style={ctaStyle}>
            <Pressable
              onPress={() => startPurchase("monthly")}
              onPressIn={pressIn}
              onPressOut={pressOut}
              disabled={Boolean(busyAction)}
              accessibilityRole="button"
              accessibilityLabel="Start monthly CreamiAI Premium"
              style={[styles.cta, { backgroundColor: theme.colors.ink, opacity: busyAction ? 0.72 : 1 }]}
            >
              <Text variant="label" style={{ color: theme.colors.canvas }}>
                {busyAction === "monthly" ? "Opening secure checkout..." : `Choose ${premiumPlan.monthlyPriceLabel}/month`}
              </Text>
            </Pressable>
          </Animated.View>
          <Pressable
            onPress={() => startPurchase("yearly")}
            disabled={Boolean(busyAction)}
            accessibilityRole="button"
            accessibilityLabel="Start yearly CreamiAI Premium"
            style={[styles.secondaryCta, { borderColor: theme.colors.primary, opacity: busyAction ? 0.72 : 1 }]}
          >
            <Text variant="label" style={{ color: theme.colors.primary }}>
              {busyAction === "yearly" ? "Opening secure checkout..." : `Choose ${premiumPlan.yearlyPriceLabel}/year`}
            </Text>
          </Pressable>
          <Pressable onPress={restore} disabled={Boolean(busyAction)} accessibilityRole="button" accessibilityLabel="Restore Premium purchase" style={styles.restore}>
            <Text variant="label" style={{ color: theme.colors.primary }}>
              {busyAction === "restore" ? "Restoring..." : "Restore purchase"}
            </Text>
          </Pressable>
        </>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center"
  },
  fill: {
    flex: 1
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingTop: 10
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 12
  },
  prices: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 12
  },
  browserNotice: {
    borderWidth: 1,
    borderRadius: 12,
    gap: 4,
    padding: 12
  },
  price: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12
  },
  cta: {
    alignItems: "center",
    borderRadius: 18,
    marginTop: 14,
    paddingVertical: 13
  },
  secondaryCta: {
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 12
  },
  restore: {
    alignItems: "center",
    paddingVertical: 4
  }
});
