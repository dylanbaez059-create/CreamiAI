import { useNavigation } from "@react-navigation/native";
import { ArrowLeft, Crown, ShieldCheck } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import { PaywallCard } from "@/features/premium/PaywallCard";
import { useCreamiTheme } from "@/theme/ThemeProvider";

export function PremiumScreen() {
  const navigation = useNavigation();
  const theme = useCreamiTheme();

  return (
    <Screen showPremiumShortcut={false}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.backButton, { backgroundColor: theme.colors.elevated, opacity: pressed ? 0.72 : 1 }]}
        >
          <ArrowLeft size={21} color={theme.colors.ink} />
        </Pressable>
        <View style={[styles.crown, { backgroundColor: theme.colors.primarySoft }]}>
          <Crown size={22} color={theme.colors.gold} />
        </View>
      </View>
      <View style={styles.intro}>
        <Text variant="title">Choose your Premium plan</Text>
        <Text muted>Unlock every CreamiAI tool with monthly flexibility or save with the yearly plan.</Text>
        <TrustBadge icon={ShieldCheck} label="Payment handled by Apple or Google" tone="primary" />
      </View>
      <PaywallCard />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21
  },
  crown: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21
  },
  intro: {
    gap: 10
  }
});
