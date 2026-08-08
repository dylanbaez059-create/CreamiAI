import type { NavigatorScreenParams } from "@react-navigation/native";

import type { Recipe } from "@/domain/recipe";

export type TabParamList = {
  Home: undefined;
  Discover: undefined;
  Create: undefined;
  Fridge: undefined;
  Grocery: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Premium: undefined;
  RecipeDetail: { recipe: Recipe };
};
