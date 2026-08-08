import "react-native-gesture-handler";

import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from "@expo-google-fonts/inter";
import { NavigationContainer, DarkTheme as NavigationDarkTheme, DefaultTheme as NavigationLightTheme, type LinkingOptions, type NavigationProp } from "@react-navigation/native";
import { createBottomTabNavigator, type BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { BlurView } from "expo-blur";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { Crown, Home, Refrigerator, Search, ShoppingBasket, Sparkles, UserRound } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, useColorScheme, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthSessionProvider } from "@/auth/AuthSessionProvider";
import { LaunchScreen } from "@/components/LaunchScreen";
import { Text } from "@/components/Text";
import { RecipeDetailScreen } from "@/features/recipes/RecipeDetailScreen";
import { DiscoverScreen } from "@/features/discover/DiscoverScreen";
import { GroceryScreen } from "@/features/grocery/GroceryScreen";
import { HomeScreen } from "@/features/home/HomeScreen";
import { OnboardingScreen } from "@/features/onboarding/OnboardingScreen";
import { PremiumScreen } from "@/features/premium/PremiumScreen";
import { ProfileScreen } from "@/features/profile/ProfileScreen";
import { RecipeGeneratorScreen } from "@/features/ai/RecipeGeneratorScreen";
import { SmartFridgeScreen } from "@/features/fridge/SmartFridgeScreen";
import { isOnboardingComplete } from "@/services/storage/userPreferences";
import { AppSettingsProvider } from "@/settings/AppSettingsProvider";
import { ThemeProvider, useCreamiTheme } from "@/theme/ThemeProvider";
import type { RootStackParamList, TabParamList } from "@/types/navigation";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ["creamiai://"],
  config: {
    screens: {
      Onboarding: "Onboarding",
      Tabs: {
        path: "Tabs",
        screens: {
          Home: "Home",
          Discover: "Discover",
          Create: "Create",
          Fridge: "Fridge",
          Grocery: "Grocery",
          Profile: "Profile"
        }
      },
      Premium: "Premium"
    }
  }
};

function CreamiTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <AdaptiveTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Create" component={RecipeGeneratorScreen} />
      <Tab.Screen name="Fridge" component={SmartFridgeScreen} />
      <Tab.Screen name="Grocery" component={GroceryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const tabItems = {
  Home: { label: "Home", icon: Home },
  Discover: { label: "Search", icon: Search },
  Create: { label: "Create", icon: Sparkles },
  Fridge: { label: "Fridge", icon: Refrigerator },
  Grocery: { label: "Grocery", icon: ShoppingBasket },
  Profile: { label: "Profile", icon: UserRound }
} as const;

function AdaptiveTabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useCreamiTheme();
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === "web" && width >= 960;

  return (
    <BlurView
      intensity={Platform.OS === "ios" ? 48 : 80}
      tint={theme.isDark ? "dark" : "light"}
      style={desktop ? styles.desktopRail : styles.mobileTabBar}
    >
      {desktop ? (
        <View style={styles.brand}>
          <View style={[styles.brandMark, { backgroundColor: theme.colors.primary }]}>
            <Sparkles size={20} color={theme.colors.canvas} />
          </View>
          <View>
            <Text variant="section">CreamiAI</Text>
            <Text variant="caption" muted>Pint workbench</Text>
          </View>
        </View>
      ) : null}
      <View style={desktop ? styles.desktopItems : styles.mobileItems}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const item = tabItems[route.name as keyof typeof tabItems];
          const Icon = item.icon;
          const color = focused ? theme.colors.ink : theme.colors.muted;

          return (
            <Pressable
              key={route.key}
              onPress={() => {
                const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name, route.params);
                }
              }}
              onLongPress={() => navigation.emit({ type: "tabLongPress", target: route.key })}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: focused }}
              style={({ pressed }) => [
                desktop ? styles.desktopItem : styles.mobileItem,
                focused && { backgroundColor: theme.colors.tabActive },
                { opacity: pressed ? 0.72 : 1 }
              ]}
            >
              <Icon color={color} size={desktop ? 20 : focused ? 22 : 21} strokeWidth={focused ? 2.6 : 2} />
              <Text variant="caption" numberOfLines={1} style={{ color, fontSize: desktop ? 13 : 10, lineHeight: desktop ? 18 : 12 }}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {desktop ? (
        <Pressable
          onPress={() => navigation.getParent<NavigationProp<RootStackParamList>>()?.navigate("Premium")}
          accessibilityRole="button"
          accessibilityLabel="Open CreamiAI Premium plans"
          style={({ pressed }) => [styles.desktopPremium, { backgroundColor: theme.colors.ink, opacity: pressed ? 0.78 : 1 }]}
        >
          <Crown size={18} color={theme.colors.gold} />
          <Text variant="label" style={{ color: theme.colors.canvas }}>Premium</Text>
        </Pressable>
      ) : null}
    </BlurView>
  );
}

function RootNavigator() {
  const theme = useCreamiTheme();
  const navigationTheme = theme.isDark ? NavigationDarkTheme : NavigationLightTheme;
  const [initialRoute, setInitialRoute] = useState<"Onboarding" | "Tabs">("Tabs");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const startupFallback = setTimeout(() => {
      if (active) {
        setInitialRoute("Onboarding");
        setReady(true);
      }
    }, 1500);

    isOnboardingComplete()
      .then((complete) => {
        if (active) {
          setInitialRoute(complete ? "Tabs" : "Onboarding");
        }
      })
      .catch(() => {
        if (active) {
          setInitialRoute("Onboarding");
        }
      })
      .finally(() => {
        clearTimeout(startupFallback);
        if (active) {
          setReady(true);
        }
      });

    return () => {
      active = false;
      clearTimeout(startupFallback);
    };
  }, []);

  if (!ready) {
    return <LaunchScreen />;
  }

  return (
    <NavigationContainer linking={linking} theme={{ ...navigationTheme, colors: { ...navigationTheme.colors, background: theme.colors.canvas } }}>
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.canvas } }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Tabs" component={CreamiTabs} />
        <Stack.Screen name="Premium" component={PremiumScreen} />
        <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const scheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold
  });

  useEffect(() => {
    if (fontError) {
      console.warn(fontError);
    }
  }, [fontError]);

  useEffect(() => {
    if (Platform.OS === "web" || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
      return;
    }

    import("expo-notifications")
      .then((Notifications) => Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: false,
          shouldSetBadge: false
        })
      }))
      .catch(() => undefined);
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded || fontError) {
      await SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        <AppSettingsProvider>
          <AuthSessionProvider>
            <ThemeProvider scheme={scheme}>
              <ErrorBoundary>
                <StatusBar style={scheme === "dark" ? "light" : "dark"} />
                <RootNavigator />
              </ErrorBoundary>
            </ThemeProvider>
          </AuthSessionProvider>
        </AppSettingsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  mobileTabBar: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    height: 76,
    borderTopWidth: 0,
    borderRadius: 28,
    overflow: "hidden",
    elevation: 0
  },
  mobileItems: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 6
  },
  mobileItem: {
    width: 52,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    gap: 2
  },
  desktopRail: {
    position: "absolute",
    zIndex: 20,
    left: 18,
    top: 18,
    bottom: 18,
    width: 212,
    overflow: "hidden",
    borderRadius: 8,
    padding: 14
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 8,
    marginBottom: 18
  },
  brandMark: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8
  },
  desktopItems: {
    flex: 1,
    gap: 6
  },
  desktopItem: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 8,
    paddingHorizontal: 12
  },
  desktopPremium: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 8,
    paddingHorizontal: 12
  }
});
