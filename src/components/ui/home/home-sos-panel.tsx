import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { EmergencyButton } from "@/src/components/ui/home/emergency-button";
import { PanicButton } from "@/src/components/ui/home/panic-button";
import { Theme } from "@/src/constants/theme";

type HomeSosPanelProps = {
  onEmergencyPress: () => void;
  onPanicPress: () => void;
  isPanicLocked?: boolean;
  panicLockTimeRemaining?: string;
  onLockedPanicPress?: () => void;
};

export function HomeSosPanel({
  onEmergencyPress,
  onPanicPress,
  isPanicLocked = false,
  panicLockTimeRemaining,
  onLockedPanicPress,
}: HomeSosPanelProps) {
  return (
    <View style={styles.root}>
      <View style={styles.topRow}>
        <View style={styles.panicButtonWrap}>
          <PanicButton
            isLocked={isPanicLocked}
            lockTimeRemaining={panicLockTimeRemaining}
            onLockedPress={onLockedPanicPress}
            onPress={onPanicPress}
          />
        </View>
        <View style={styles.headerCenter}>
          <AppText style={styles.title} variant="titleSm">
            Reportar emergencia
          </AppText>
          <AppText style={styles.subtitle} tone="muted" variant="caption">
            Solo para situaciones reales
          </AppText>
        </View>
        <View style={styles.topRightSpacer} />
      </View>

      <View style={styles.buttonWrap}>
        <EmergencyButton onPress={onEmergencyPress} />
      </View>

      <AppText style={styles.hint} tone="secondary" variant="caption">
        Toca para iniciar · Se comparte tu ubicación
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.emergencyRing,
    borderCurve: "continuous",
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    gap: Theme.spacing.sm,
    marginBottom: Theme.layout.sectionGap,
    paddingBottom: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    ...Theme.elevation.sm,
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  panicButtonWrap: {
    alignItems: "flex-start",
    minWidth: 85,
  },
  headerCenter: {
    alignItems: "center",
    flex: 1,
  },
  topRightSpacer: {
    minWidth: 85,
  },
  title: {
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
  },
  buttonWrap: {
    paddingVertical: Theme.spacing.sm,
  },
  hint: {
    textAlign: "center",
  },
});
