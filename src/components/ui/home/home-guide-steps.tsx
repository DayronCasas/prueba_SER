import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type GuideStep = {
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
};

type HomeGuideStepsProps = {
  steps: GuideStep[];
};

export function HomeGuideSteps({ steps }: HomeGuideStepsProps) {
  return (
    <View style={styles.root}>
      {steps.map((step, index) => (
        <View key={step.title} style={[styles.row, index < steps.length - 1 && styles.rowDivider]}>
          <View style={styles.leading}>
            <View style={[styles.iconWrap, index === 0 && styles.iconPrimary]}>
              <Ionicons
                color={index === 0 ? Theme.colors.primary : Theme.colors.textSecondary}
                name={step.icon}
                size={22}
              />
              <View style={styles.stepBadge}>
                <AppText style={styles.stepNumber} variant="caption">
                  {index + 1}
                </AppText>
              </View>
            </View>
          </View>

          <View style={styles.copy}>
            <AppText variant="bodyStrong">{step.title}</AppText>
            <AppText style={styles.description} tone="secondary" variant="body">
              {step.description}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const ICON_SIZE = 48;
const BADGE_SIZE = 22;

const styles = StyleSheet.create({
  root: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.md,
  },
  rowDivider: {
    borderBottomColor: Theme.colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  leading: {
    alignItems: "center",
    flexShrink: 0,
    justifyContent: "center",
    width: ICON_SIZE,
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceMuted,
    borderCurve: "continuous",
    borderRadius: 14,
    height: ICON_SIZE,
    justifyContent: "center",
    position: "relative",
    width: ICON_SIZE,
  },
  iconPrimary: {
    backgroundColor: Theme.colors.primarySoft,
  },
  stepBadge: {
    alignItems: "center",
    backgroundColor: Theme.colors.authDeep,
    borderColor: Theme.colors.surface,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: 2,
    height: BADGE_SIZE,
    justifyContent: "center",
    left: -6,
    position: "absolute",
    top: -6,
    width: BADGE_SIZE,
  },
  stepNumber: {
    color: Theme.colors.textOnDark,
    fontFamily: Theme.fonts.bodyExtraBold,
    fontSize: 11,
    lineHeight: 14,
    textAlign: "center",
  },
  copy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  description: {
    lineHeight: 22,
  },
});
