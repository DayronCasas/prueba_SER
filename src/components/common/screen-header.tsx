import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common/app-text";
import { IconButton } from "@/src/components/common/icon-button";
import { Theme } from "@/src/constants/theme";

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  subtitleIcon?: keyof typeof Ionicons.glyphMap;
  kicker?: string;
  initial?: string;
  actionIcon?: keyof typeof Ionicons.glyphMap;
  actionLabel?: string;
  onAction?: () => void;
  trailing?: ReactNode;
};

export function ScreenHeader({
  title,
  subtitle,
  subtitleIcon = "location",
  kicker,
  initial,
  actionIcon,
  actionLabel,
  onAction,
  trailing,
}: ScreenHeaderProps) {
  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={Theme.gradients.headerGlow}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.glowBand}
      />
      <View style={styles.header}>
        <View style={styles.identity}>
          {initial ? (
            <View style={styles.avatarShell}>
              <LinearGradient
                colors={Theme.gradients.primary}
                end={{ x: 1, y: 1 }}
                start={{ x: 0, y: 0 }}
                style={styles.avatarRing}
              />
              <View style={styles.avatar}>
                <AppText style={styles.avatarText} variant="titleSm">
                  {initial}
                </AppText>
              </View>
            </View>
          ) : null}
          <View style={styles.copy}>
            {kicker ? (
              <AppText style={styles.kicker} variant="label">
                {kicker}
              </AppText>
            ) : null}
            <AppText variant="titleSm">{title}</AppText>
            {subtitle ? (
              <View style={styles.subtitleRow}>
                <View style={styles.subtitleIcon}>
                  <Ionicons color={Theme.colors.primary} name={subtitleIcon} size={12} />
                </View>
                <AppText style={styles.subtitle} tone="secondary" variant="caption">
                  {subtitle}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>

        {trailing ??
          (actionIcon && onAction && actionLabel ? (
            <IconButton
              accessibilityLabel={actionLabel}
              icon={actionIcon}
              onPress={onAction}
            />
          ) : null)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: Theme.spacing.md,
    overflow: "hidden",
    position: "relative",
  },
  glowBand: {
    borderRadius: Theme.radius.lg,
    height: "100%",
    left: -Theme.layout.screenGutter,
    position: "absolute",
    right: -Theme.layout.screenGutter,
    top: -Theme.spacing.sm,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  identity: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  avatarShell: {
    alignItems: "center",
    height: 52,
    justifyContent: "center",
    width: 52,
  },
  avatarRing: {
    borderRadius: 26,
    height: 52,
    position: "absolute",
    width: 52,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  avatarText: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyExtraBold,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  kicker: {
    color: Theme.colors.primary,
  },
  subtitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  subtitleIcon: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderRadius: 8,
    height: 22,
    justifyContent: "center",
    width: 22,
  },
  subtitle: {
    color: Theme.colors.textSecondary,
    flexShrink: 1,
  },
});
