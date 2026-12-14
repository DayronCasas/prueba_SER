import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type FeatureRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  iconBg?: string;
  iconColor?: string;
  trailing?: ReactNode;
  step?: number;
  /** Línea divisoria inferior entre filas en listas */
  divider?: boolean;
};

export function FeatureRow({
  icon,
  title,
  description,
  iconBg = Theme.colors.primarySoft,
  iconColor = Theme.colors.primary,
  trailing,
  step,
  divider,
}: FeatureRowProps) {
  return (
    <View style={[styles.row, divider && styles.divider]}>
      {step != null ? (
        <View style={styles.step}>
          <AppText style={styles.stepText} variant="caption">
            {step}
          </AppText>
        </View>
      ) : (
        <View style={[styles.icon, { backgroundColor: iconBg }]}>
          <Ionicons color={iconColor} name={icon} size={Theme.touch.iconMd} />
        </View>
      )}
      <View style={styles.copy}>
        <AppText variant="bodyStrong">{title}</AppText>
        {description ? (
          <AppText style={styles.description} tone="muted" variant="caption">
            {description}
          </AppText>
        ) : null}
      </View>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.md,
    minHeight: Theme.touch.minTarget,
    paddingVertical: Theme.spacing.xs,
  },
  divider: {
    borderBottomColor: Theme.colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  icon: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    width: Theme.touch.minTarget,
  },
  step: {
    alignItems: "center",
    backgroundColor: Theme.colors.authDeep,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  stepText: {
    color: Theme.colors.textOnDark,
    fontFamily: Theme.fonts.bodyExtraBold,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  description: {
    lineHeight: 20,
  },
});
