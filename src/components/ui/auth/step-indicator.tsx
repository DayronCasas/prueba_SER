import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type StepIndicatorProps = {
  currentStep: number;
  totalSteps: number;
  labels: string[];
};

export function StepIndicator({ currentStep, totalSteps, labels }: StepIndicatorProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.track}>
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;

          return (
            <View key={stepNumber} style={styles.stepItem}>
              <View
                style={[
                  styles.dot,
                  isCompleted && styles.dotCompleted,
                  isActive && styles.dotActive,
                ]}
              >
                <AppText
                  style={[
                    styles.dotText,
                    (isActive || isCompleted) && styles.dotTextActive,
                  ]}
                  variant="caption"
                >
                  {stepNumber}
                </AppText>
              </View>
              <AppText
                numberOfLines={1}
                style={[
                  styles.label,
                  isActive && styles.labelActive,
                  isCompleted && styles.labelCompleted,
                ]}
                tone={isActive ? "default" : isCompleted ? "default" : "muted"}
                variant="caption"
              >
                {labels[index]}
              </AppText>
            </View>
          );
        })}
      </View>
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${(currentStep / totalSteps) * 100}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.xs,
  },
  track: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stepItem: {
    alignItems: "center",
    flex: 1,
  },
  dot: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderRadius: 16,
    borderWidth: 1.5,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  dotActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  dotCompleted: {
    backgroundColor: Theme.colors.success,
    borderColor: Theme.colors.success,
  },
  dotText: {
    color: Theme.colors.textTertiary,
    fontFamily: Theme.fonts.bodyExtraBold,
    fontSize: 12,
    textAlign: "center",
  },
  dotTextActive: {
    color: Theme.colors.textOnDark,
  },
  label: {
    fontFamily: Theme.fonts.bodySemiBold,
    marginTop: 6,
    textAlign: "center",
  },
  labelActive: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyBold,
  },
  labelCompleted: {
    color: Theme.colors.success,
    fontFamily: Theme.fonts.bodyBold,
  },
  progressBar: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderRadius: Theme.radius.full,
    height: 5,
    overflow: "hidden",
  },
  progressFill: {
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.radius.full,
    height: "100%",
  },
});
