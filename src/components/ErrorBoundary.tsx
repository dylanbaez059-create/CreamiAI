import { Component, type ErrorInfo, type PropsWithChildren } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { lightColors } from "@/theme/tokens";

type ErrorBoundaryState = {
  error: Error | null;
};

export class ErrorBoundary extends Component<PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    error: null
  };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("CreamiAI render failure", error, info.componentStack);
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <View style={styles.root}>
        <Text variant="title" style={styles.title}>
          Something melted.
        </Text>
        <Text muted style={styles.copy}>
          CreamiAI hit an unexpected screen error. Your saved recipes and grocery list are still safe.
        </Text>
        <Pressable onPress={() => this.setState({ error: null })} style={styles.button}>
          <Text variant="label" style={styles.buttonText}>
            Try again
          </Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 28,
    backgroundColor: lightColors.canvas
  },
  title: {
    textAlign: "center"
  },
  copy: {
    textAlign: "center"
  },
  button: {
    borderRadius: 18,
    backgroundColor: lightColors.primary,
    paddingHorizontal: 18,
    paddingVertical: 13
  },
  buttonText: {
    color: lightColors.canvas
  }
});
