import { Alert, Platform } from "react-native";

/**
 * En React Native Web, `Alert.alert` con botones no dispara `onPress` de forma fiable.
 * Usamos `window.confirm` / `window.alert` en navegador.
 */
export function showUserMessage(title: string, message: string) {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

export function confirmUserAction(
  title: string,
  message: string,
  onConfirm: () => void | Promise<void>,
  options?: { confirmText?: string; cancelText?: string },
): void {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const accepted = window.confirm(`${title}\n\n${message}`);
    if (accepted) {
      void Promise.resolve(onConfirm());
    }
    return;
  }

  Alert.alert(title, message, [
    { text: options?.cancelText ?? "CANCELAR", style: "cancel" },
    {
      text: options?.confirmText ?? "CONFIRMAR",
      onPress: () => void Promise.resolve(onConfirm()),
    },
  ]);
}
