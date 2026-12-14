import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppButton } from "@/src/components/common/app-button";
import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

type EmptyStateProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  iconColor?: string;
  iconBg?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon,
  title,
  description,
  iconColor = Theme.colors.primary,
  iconBg = Theme.colors.primarySoft,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons color={iconColor} name={icon} size={28} />
      </View>
      <AppText style={styles.title} variant="bodyStrong">
        {title}
      </AppText>
      <AppText style={styles.description} tone="muted" variant="body">
        {description}
      </AppText>
      {actionLabel && onAction ? (
        <AppButton onPress={onAction} style={styles.action} title={actionLabel} variant="secondary" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    gap: Theme.spacing.sm,
    padding: Theme.spacing.lg,
    ...Theme.elevation.sm,
  },
  iconWrap: {
    alignItems: "center",
    borderRadius: Theme.radius.full,
    height: 56,
    justifyContent: "center",
    marginBottom: Theme.spacing.xs,
    width: 56,
  },
  title: {
    textAlign: "center",
  },
  description: {
    lineHeight: 22,
    textAlign: "center",
  },
  action: {
    marginTop: Theme.spacing.sm,
    width: "100%",
  },
});
