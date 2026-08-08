import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { Text } from "@/components/Text";
import { useCreamiTheme } from "@/theme/ThemeProvider";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon: Icon, title, body, actionLabel, onAction }: EmptyStateProps) {
  const theme = useCreamiTheme();

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.line }]}>
      <View style={[styles.icon, { backgroundColor: theme.colors.primarySoft }]}>
        <Icon size={26} color={theme.colors.primary} />
      </View>
      <Text variant="section" style={styles.center}>
        {title}
      </Text>
      <Text muted style={styles.center}>
        {body}
      </Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} style={[styles.action, { backgroundColor: theme.colors.primary }]}>
          <Text variant="label" style={{ color: theme.colors.canvas }}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 22,
    padding: 22
  },
  icon: {
    width: 54,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 27
  },
  center: {
    textAlign: "center"
  },
  action: {
    borderRadius: 17,
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 11
  }
});
