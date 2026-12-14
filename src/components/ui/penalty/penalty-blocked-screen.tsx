import { Ionicons } from "@expo/vector-icons";
import { Modal, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton, AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import type { AccountBlockInfo, PenaltyAuthErrorInfo, PenaltyState } from "@/src/types";
import { formatPenaltyDate } from "@/src/utils/penalty";

type PenaltyBlockedScreenProps = {
  visible: boolean;
  penalty?: PenaltyState | null;
  authError?: AccountBlockInfo | PenaltyAuthErrorInfo | null;
  onAction: () => void;
  actionLabel?: string;
};

function resolveIcon(kind: AccountBlockInfo["kind"] | undefined, isPermanent: boolean) {
  if (kind === "inactive-account" || kind === "access-revoked") {
    return "ban";
  }
  if (isPermanent || kind === "permanent") {
    return "lock-closed";
  }
  return "time";
}

function resolveCopy(
  penalty: PenaltyState | null | undefined,
  authError: AccountBlockInfo | PenaltyAuthErrorInfo | null | undefined,
) {
  if (authError) {
    return {
      icon: resolveIcon(authError.kind, authError.kind === "permanent"),
      iconColor: Theme.colors.danger,
      iconBg: Theme.colors.dangerSoft,
      title: authError.title,
      body: authError.message,
      reason: authError.reason,
      endDate: authError.endDate,
    };
  }

  const isPermanent = penalty?.level === 3;

  return {
    icon: resolveIcon(undefined, isPermanent),
    iconColor: Theme.colors.danger,
    iconBg: Theme.colors.dangerSoft,
    title: isPermanent ? "Cuenta bloqueada permanentemente" : "Cuenta bloqueada temporalmente",
    body: isPermanent
      ? "Tu acceso a Cañete Seguro fue suspendido de forma definitiva. Contacta a la municipalidad si crees que se trata de un error."
      : penalty?.blockEndDate
        ? `No puedes usar la aplicación hasta el ${formatPenaltyDate(penalty.blockEndDate) ?? "fin del bloqueo"}.`
        : "Tu cuenta está bloqueada temporalmente por incumplimiento de las normas de uso.",
    reason: penalty?.reason ?? null,
    endDate: penalty?.blockEndDate ?? null,
  };
}

export function PenaltyBlockedScreen({
  visible,
  penalty,
  authError,
  onAction,
  actionLabel = "Volver al inicio de sesión",
}: PenaltyBlockedScreenProps) {
  const insets = useSafeAreaInsets();
  const copy = resolveCopy(penalty, authError);

  return (
    <Modal animationType="fade" statusBarTranslucent transparent visible={visible}>
      <View
        style={[
          styles.screen,
          {
            paddingTop: insets.top + Theme.spacing.xl,
            paddingBottom: insets.bottom + Theme.spacing.lg,
          },
        ]}
      >
        <View style={styles.card}>
          <View style={[styles.iconWrap, { backgroundColor: copy.iconBg }]}>
            <Ionicons color={copy.iconColor} name={copy.icon as "lock-closed"} size={30} />
          </View>

          <AppText style={styles.title} variant="title">
            {copy.title}
          </AppText>
          <AppText tone="secondary" variant="body">
            {copy.body}
          </AppText>

          {copy.reason ? (
            <View style={styles.reasonBox}>
              <AppText style={styles.reasonLabel} tone="muted" variant="overline">
                Motivo
              </AppText>
              <AppText tone="secondary" variant="bodyStrong">
                {copy.reason}
              </AppText>
            </View>
          ) : null}

          <AppButton onPress={onAction} solid title={actionLabel} variant="primary" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Theme.colors.authDeep,
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.lg,
  },
  card: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.dangerSoft,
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
    borderRadius: Theme.radius.full,
    height: 56,
    justifyContent: "center",
    width: 56,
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
    color: Theme.colors.danger,
  },
});
