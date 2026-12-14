import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton, AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import type { PenaltyState } from "@/src/types";
import { penaltyWarningMessage } from "@/src/utils/penalty";

type PenaltyWarningModalProps = {
  visible: boolean;
  penalty: PenaltyState;
  onDismiss: () => void;
};

export function PenaltyWarningModal({ visible, penalty, onDismiss }: PenaltyWarningModalProps) {
  const insets = useSafeAreaInsets();
  const copy = penaltyWarningMessage(penalty);

  return (
    <Modal
      animationType="fade"
      onRequestClose={onDismiss}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={[styles.backdrop, { paddingTop: insets.top + Theme.spacing.lg, paddingBottom: insets.bottom + Theme.spacing.lg }]}>
        <Pressable accessibilityLabel="Cerrar aviso" accessibilityRole="button" onPress={onDismiss} style={StyleSheet.absoluteFill} />

        <View accessibilityViewIsModal style={styles.card}>
          <View style={styles.iconWrap}>
            <Ionicons color={Theme.colors.warning} name="warning" size={28} />
          </View>

          <AppText style={styles.title} variant="title">
            {copy.title}
          </AppText>
          <AppText tone="secondary" variant="body">
            {copy.body}
          </AppText>

          {penalty.reason ? (
            <View style={styles.reasonBox}>
              <AppText style={styles.reasonLabel} tone="muted" variant="overline">
                Motivo
              </AppText>
              <AppText tone="secondary" variant="bodyStrong">
                {penalty.reason}
              </AppText>
            </View>
          ) : null}

          <AppButton onPress={onDismiss} solid title="Entendido" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: Theme.colors.overlay,
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.lg,
  },
  card: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.warningSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    gap: Theme.spacing.md,
    padding: Theme.spacing.lg,
    ...Theme.elevation.lg,
  },
  iconWrap: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: Theme.colors.warningSoft,
    borderRadius: Theme.radius.full,
    height: 52,
    justifyContent: "center",
    width: 52,
  },
  title: {
    marginTop: Theme.spacing.xs,
  },
  reasonBox: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    gap: 4,
    padding: Theme.spacing.md,
  },
  reasonLabel: {
    color: Theme.colors.warning,
  },
});
