import { useEffect, useState } from "react";
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton, AppText, TextField } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type ProfileDeleteSheetProps = {
  deleting: boolean;
  visible: boolean;
  onClose: () => void;
  onConfirm: (password: string) => void;
};

export function ProfileDeleteSheet({
  deleting,
  visible,
  onClose,
  onConfirm,
}: ProfileDeleteSheetProps) {
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (!visible) {
      setPassword("");
      setError(null);
      setKeyboardHeight(0);
      return;
    }

    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  const sheetBottomPad =
    Math.max(insets.bottom, Theme.spacing.md) +
    (keyboardHeight > 0 ? Math.max(0, keyboardHeight - insets.bottom) : 0);

  const handleConfirm = () => {
    if (!password.trim()) {
      setError("Ingresa tu contraseña para confirmar.");
      return;
    }
    onConfirm(password);
  };

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.overlay}>
        <Pressable accessibilityLabel="Cerrar" accessibilityRole="button" onPress={onClose} style={styles.backdrop} />

        <View style={[styles.sheet, { paddingBottom: sheetBottomPad }]}>
          <View style={styles.handle} />

          <AppText variant="titleSm">Eliminar cuenta</AppText>
          <AppText style={styles.subtitle} tone="secondary" variant="body">
            Esta acción desactiva tu cuenta de forma permanente. Confirma con tu contraseña.
          </AppText>

          <TextField
            editable={!deleting}
            error={error ?? undefined}
            icon="lock-closed-outline"
            label="Contraseña"
            onChangeText={(text) => {
              setPassword(text);
              if (error) setError(null);
            }}
            secureTextEntry
            showPasswordToggle
            value={password}
          />

          <View style={styles.actions}>
            <AppButton onPress={onClose} style={styles.btnFlex} title="Cancelar" variant="outline" />
            <AppButton
              disabled={deleting}
              loading={deleting}
              onPress={handleConfirm}
              style={styles.btnFlex}
              title="Eliminar"
              variant="danger"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Theme.colors.overlay,
  },
  sheet: {
    backgroundColor: Theme.colors.surface,
    borderTopLeftRadius: Theme.radius.xl,
    borderTopRightRadius: Theme.radius.xl,
    gap: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.sm,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: Theme.colors.border,
    borderRadius: Theme.radius.full,
    height: 4,
    marginBottom: Theme.spacing.sm,
    width: 40,
  },
  subtitle: {
    lineHeight: 22,
    marginBottom: Theme.spacing.xs,
  },
  actions: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.sm,
  },
  btnFlex: {
    flex: 1,
  },
});
