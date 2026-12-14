import { StyleSheet, View } from "react-native";

import { AppButton, AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type ProfileAccountActionsProps = {
  onDelete: () => void;
  onLogout: () => void;
};

export function ProfileAccountActions({ onDelete, onLogout }: ProfileAccountActionsProps) {
  return (
    <View style={styles.root}>
      <AppText style={styles.title} tone="muted" variant="caption">
        ACCIONES DE CUENTA
      </AppText>

      <View style={styles.card}>
        <AppText style={styles.warning} tone="secondary" variant="caption">
          Estas acciones requieren confirmación y pueden afectar tu acceso a la app.
        </AppText>

        <AppButton
          icon="trash-outline"
          onPress={onDelete}
          style={styles.btn}
          title="Eliminar cuenta"
          variant="danger"
        />

        <AppButton
          icon="log-out-outline"
          onPress={onLogout}
          style={styles.btn}
          title="Cerrar sesión"
          variant="outline"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.lg,
  },
  title: {
    letterSpacing: 0.6,
  },
  card: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Theme.spacing.sm,
    padding: Theme.spacing.md,
    ...Theme.elevation.sm,
  },
  warning: {
    lineHeight: 18,
  },
  btn: {
    width: "100%",
  },
});
