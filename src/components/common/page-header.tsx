import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common/app-text";
import { IconButton } from "@/src/components/common/icon-button";
import { Theme } from "@/src/constants/theme";

type PageHeaderProps = {
  overline?: string;
  title: string;
  subtitle?: string;
  subtitleIcon?: keyof typeof Ionicons.glyphMap;
  initial?: string;
  actionIcon?: keyof typeof Ionicons.glyphMap;
  actionLabel?: string;
  onAction?: () => void;
  trailing?: ReactNode;
  /** Serif para titulares de pantalla principal */
  display?: boolean;
};

export function PageHeader({
  overline,
  title,
  subtitle,
  subtitleIcon = "location-outline",
  initial,
  actionIcon,
  actionLabel,
  onAction,
  trailing,
  display = false,
}: PageHeaderProps) {
  return (
    <View style={styles.root}>
      <View style={styles.main}>
        {initial ? (
          <View style={styles.avatar}>
            <AppText style={styles.avatarText} variant="bodyStrong">
              {initial}
            </AppText>
          </View>
        ) : null}

        <View style={styles.copy}>
          {overline ? (
            <AppText style={styles.overline} variant="overline">
              {overline}
            </AppText>
          ) : null}
          <AppText variant={display ? "displaySm" : "title"}>{title}</AppText>
          {subtitle ? (
            <View style={styles.subtitleRow}>
              <Ionicons color={Theme.colors.primary} name={subtitleIcon} size={Theme.touch.iconSm} />
              <AppText style={styles.subtitle} tone="secondary" variant="caption">
                {subtitle}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>

      {trailing ??
        (actionIcon && onAction && actionLabel ? (
          <IconButton accessibilityLabel={actionLabel} icon={actionIcon} onPress={onAction} />
        ) : null)}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: Theme.spacing.sm,
    justifyContent: "space-between",
    marginBottom: Theme.layout.sectionGap,
  },
  main: {
    alignItems: "flex-start",
    flex: 1,
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.primaryMuted,
    borderCurve: "continuous",
    borderRadius: 20,
    borderWidth: 1.5,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    marginTop: 2,
    width: Theme.touch.minTarget,
    ...Theme.elevation.sm,
  },
  avatarText: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyExtraBold,
    fontSize: 20,
  },
  copy: {
    flex: 1,
    gap: Theme.spacing.xs,
  },
  overline: {
    color: Theme.colors.primary,
  },
  subtitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    marginTop: 2,
  },
  subtitle: {
    flexShrink: 1,
  },
});
