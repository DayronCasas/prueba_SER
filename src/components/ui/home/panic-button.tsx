import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Pressable,
  StyleSheet,
} from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type PanicButtonProps = {
  onPress: () => void;
  isLocked: boolean;
  lockTimeRemaining?: string; // Ej: "11h 59m"
  onLockedPress?: () => void;
};

export function PanicButton({
  onPress,
  isLocked,
  lockTimeRemaining,
  onLockedPress,
}: PanicButtonProps) {
  const handlePress = () => {
    if (isLocked) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      onLockedPress?.();
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    onPress();
  };

  if (isLocked) {
    return (
      <Pressable
        accessibilityHint="Botón de pánico bloqueado por 12 horas"
        accessibilityRole="button"
        accessibilityLabel={`Pánico bloqueado. Espera ${lockTimeRemaining || "12 horas"}`}
        onPress={handlePress}
        style={({ pressed }) => [styles.lockedCircle, pressed && styles.pressedState]}
      >
        <Ionicons color={Theme.panicLocked.icon} name="lock-closed" size={16} />
        <AppText style={styles.lockedTimer}>{lockTimeRemaining || "12h 00m"}</AppText>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityHint="Dispara la cuenta regresiva de 8 segundos para enviar alerta de pánico inmediata"
      accessibilityRole="button"
      accessibilityLabel="Botón circular de Pánico Inmediato"
      onPress={handlePress}
      style={({ pressed }) => [styles.activeCircle, pressed && styles.pressedState]}
    >
      <Ionicons color={Theme.colors.textOnDark} name="warning" size={20} />
      <AppText style={styles.activeText}>PÁNICO</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  activeCircle: {
    alignItems: "center",
    backgroundColor: Theme.colors.emergency,
    borderColor: Theme.colors.emergencyBright,
    borderRadius: 29,
    borderWidth: 2,
    elevation: 4,
    height: 58,
    justifyContent: "center",
    shadowColor: Theme.colors.emergency,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    width: 58,
  },
  pressedState: {
    opacity: 0.88,
    transform: [{ scale: 0.94 }],
  },
  activeText: {
    color: Theme.colors.textOnDark,
    fontFamily: Theme.fonts.displayHeavy,
    fontSize: 9,
    letterSpacing: 0.5,
    lineHeight: 11,
    marginTop: 2,
  },
  lockedCircle: {
    alignItems: "center",
    backgroundColor: Theme.panicLocked.bg,
    borderColor: Theme.panicLocked.border,
    borderRadius: 29,
    borderWidth: 1.5,
    elevation: 2,
    height: 58,
    justifyContent: "center",
    paddingHorizontal: 2,
    shadowColor: Theme.colors.shadowDeep,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    width: 58,
  },
  lockedTimer: {
    color: Theme.panicLocked.text,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 8.5,
    letterSpacing: 0.2,
    lineHeight: 10,
    marginTop: 2,
    textAlign: "center",
  },
});
