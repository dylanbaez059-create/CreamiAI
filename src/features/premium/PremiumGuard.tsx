import { Lock } from "lucide-react-native";
import type { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { EmptyState } from "@/components/EmptyState";
import { premiumPlan } from "@/domain/subscription";
import { PaywallCard } from "@/features/premium/PaywallCard";
import { usePremiumEntitlement } from "@/services/subscriptions/premiumEntitlement";

type PremiumGuardProps = PropsWithChildren<{
  feature: string;
}>;

export function PremiumGuard({ feature, children }: PremiumGuardProps) {
  const { cloudUserId, profile } = useAuthSession();
  const entitlement = usePremiumEntitlement(cloudUserId, Boolean(profile?.premium));

  if (entitlement.active) {
    return <>{children}</>;
  }

  return (
    <View style={styles.locked}>
      <EmptyState
        icon={Lock}
        title={`${feature} is premium`}
        body={entitlement.ready ? `Premium is ${premiumPlan.smartFridgePriceLabel}. Unlock this feature when you are ready.` : "Checking Premium entitlement..."}
      />
      <PaywallCard />
    </View>
  );
}

const styles = StyleSheet.create({
  locked: {
    gap: 14
  }
});
