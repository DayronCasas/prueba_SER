import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

const STEPS = ["Tipo", "Confirmar", "Enviado"] as const;
const STEP_WIDTH = 76;
const CONNECTOR_WIDTH = 36;

type EmergencyStepBarProps = {
  current: 1 | 2 | 3;
};

export function EmergencyStepBar({ current }: EmergencyStepBarProps) {
  return (
    <View accessibilityRole="progressbar" style={styles.wrap}>
      <View style={styles.track}>
        {STEPS.map((label, index) => {
          const step = index + 1;
          const isActive = step === current;
          const isDone = step < current;

          return (
            <View key={label} style={styles.stepUnit}>
              <View style={styles.stepRow}>
                <View style={styles.dotColumn}>
                  <View
                    style={[
                      styles.dot,
                      isDone && styles.dotDone,
                      isActive && styles.dotActive,
                    ]}
                  >
                    {isDone ? (
                      <Ionicons color={Theme.colors.textOnDark} name="checkmark" size={14} />
                    ) : (
                      <AppText
                        style={[
                          styles.dotText,
                          (isDone || isActive) && styles.dotTextActive,
                        ]}
                        variant="caption"
                      >
                        {step}
                      </AppText>
                    )}
                  </View>
                  <AppText
                    style={[styles.label, isActive && styles.labelActive]}
                    tone={isActive ? undefined : "muted"}
                    variant="caption"
                  >
                    {label}
                  </AppText>
                </View>

                {index < STEPS.length - 1 ? (
                  <View
                    style={[
                      styles.connector,
                      step < current && styles.connectorDone,
                    ]}
                  />
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    marginBottom: Theme.spacing.lg,
    width: "100%",
  },
  track: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "center",
  },
  stepUnit: {
    flexDirection: "row",
  },
  stepRow: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  dotColumn: {
    alignItems: "center",
    gap: 8,
    width: STEP_WIDTH,
  },
  dot: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceMuted,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    height: 30,
    justifyContent: "center",
    width: 30,
  },
  dotActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  dotDone: {
    backgroundColor: Theme.colors.success,
    borderColor: Theme.colors.success,
  },
  dotText: {
    color: Theme.colors.textTertiary,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 12,
  },
  dotTextActive: {
    color: Theme.colors.textOnDark,
  },
  connector: {
    backgroundColor: Theme.colors.border,
    height: 2,
    marginTop: 14,
    width: CONNECTOR_WIDTH,
  },
  connectorDone: {
    backgroundColor: Theme.colors.success,
  },
  label: {
    textAlign: "center",
  },
  labelActive: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodySemiBold,
  },
});
