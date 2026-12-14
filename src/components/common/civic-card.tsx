import { LinearGradient } from "expo-linear-gradient";
import { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

import { PressableScale } from "@/src/components/common/pressable-scale";
import { Theme } from "@/src/constants/theme";

type CivicCardVariant = "elevated" | "flat" | "tinted" | "inset";

type CivicCardProps = {
  children: ReactNode;
  variant?: CivicCardVariant;
  onPress?: () => void;
  style?: ViewStyle;
  tint?: string;
  padding?: keyof typeof Theme.spacing;
  accessibilityLabel?: string;
};

export function CivicCard({
  children,
  variant = "elevated",
  onPress,
  style,
  tint = Theme.colors.primarySoft,
  padding = "md",
  accessibilityLabel,
}: CivicCardProps) {
  const shellStyle = [
    styles.base,
    variant === "elevated" && styles.elevated,
    variant === "flat" && styles.flat,
    variant === "tinted" && { backgroundColor: tint, borderColor: `${Theme.colors.primary}22` },
    variant === "inset" && styles.inset,
    style,
  ];

  const content = (
    <View style={[styles.inner, { padding: Theme.spacing[padding] }]}>{children}</View>
  );

  if (onPress) {
    return (
      <PressableScale accessibilityLabel={accessibilityLabel} onPress={onPress} style={shellStyle}>
        {content}
      </PressableScale>
    );
  }

  return <View style={shellStyle}>{content}</View>;
}

type CivicHeroCardProps = {
  children: ReactNode;
  style?: ViewStyle;
};

export function CivicHeroCard({ children, style }: CivicHeroCardProps) {
  return (
    <View style={[styles.heroWrap, style]}>
      <LinearGradient
        colors={Theme.gradients.primary}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.heroGradient}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  elevated: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderTopColor: Theme.colors.highlightOnDark,
    ...Theme.elevation.sm,
  },
  flat: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
  },
  inset: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderColor: "transparent",
  },
  inner: {
    gap: Theme.spacing.sm,
  },
  heroWrap: {
    borderCurve: "continuous",
    borderRadius: Theme.radius.xl,
    overflow: "hidden",
    ...Theme.elevation.primaryGlow,
  },
  heroGradient: {
    padding: Theme.layout.screenGutter,
    paddingVertical: Theme.spacing.lg,
  },
});
