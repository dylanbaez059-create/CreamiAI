import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { Crown } from "lucide-react-native";
import type { PropsWithChildren } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useCreamiTheme } from "@/theme/ThemeProvider";
import { Text } from "@/components/Text";
import type { RootStackParamList } from "@/types/navigation";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  showPremiumShortcut?: boolean;
}>;

export function Screen({ children, scroll = true, showPremiumShortcut = true }: ScreenProps) {
  const theme = useCreamiTheme();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === "web" && width >= 960;
  const insideTabs = Boolean(navigation.getParent());
  const content = (
    <View style={styles.content}>
      {showPremiumShortcut && !desktop ? (
        <View style={styles.premiumRow}>
          <Pressable
            onPress={() => (navigation.getParent<NavigationProp<RootStackParamList>>() ?? navigation).navigate("Premium")}
            accessibilityRole="button"
            accessibilityLabel="Open CreamiAI Premium plans"
            style={({ pressed }) => [
              styles.premiumButton,
              { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line, opacity: pressed ? 0.72 : 1 }
            ]}
          >
            <Crown size={17} color={theme.colors.gold} />
            <Text variant="label">Premium</Text>
          </Pressable>
        </View>
      ) : null}
      {children}
    </View>
  );

  return (
    <View style={[styles.root, insideTabs && desktop && styles.desktopRoot, { backgroundColor: theme.colors.canvas }]}>
      <LinearGradient
        colors={theme.isDark ? ["#173229", "#101512", "#101512"] : ["#E8F8EF", "#F8FAF6", "#F8FAF6"]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        {scroll ? (
          <ScrollView contentContainerStyle={[styles.scroll, desktop && styles.desktopScroll]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {content}
          </ScrollView>
        ) : (
          content
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  desktopRoot: {
    marginLeft: 230
  },
  safe: {
    flex: 1
  },
  scroll: {
    paddingBottom: 120
  },
  content: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    gap: 20,
    paddingHorizontal: 20,
    paddingTop: 8
  },
  desktopScroll: {
    paddingBottom: 40
  },
  premiumRow: {
    alignItems: "flex-end",
    minHeight: 38
  },
  premiumButton: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 13
  }
});
