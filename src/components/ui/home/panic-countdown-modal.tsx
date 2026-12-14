import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type PanicCountdownModalProps = {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

const COUNTDOWN_SECONDS = 8;

export function PanicCountdownModal({
  visible,
  onCancel,
  onConfirm,
}: PanicCountdownModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Guardar referencias estables a los callbacks para evitar recreaciones de useEffect
  const onConfirmRef = useRef(onConfirm);
  const onCancelRef = useRef(onCancel);
  useEffect(() => {
    onConfirmRef.current = onConfirm;
    onCancelRef.current = onCancel;
  });

  useEffect(() => {
    if (visible) {
      setSecondsLeft(COUNTDOWN_SECONDS);
      let count = COUNTDOWN_SECONDS;

      // Vibración de advertencia inicial
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});

      // Temporizador seguro de 8 segundos sin animaciones de parpadeo/agrandamiento
      timerRef.current = setInterval(() => {
        count -= 1;
        setSecondsLeft(count);

        if (count > 0) {
          // Vibración por cada segundo
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        } else {
          // Llegó a 0: detener timer y disparar confirmación
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          onConfirmRef.current();
        }
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };
    }
  }, [visible]);

  const handleCancel = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onCancelRef.current();
  };

  return (
    <Modal
      animationType="fade"
      hardwareAccelerated
      onRequestClose={handleCancel}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Encabezado de Emergencia */}
          <View style={styles.header}>
            <Ionicons color={Theme.colors.emergencyBright} name="warning" size={36} />
            <AppText style={styles.title} variant="titleSm">
              ACTIVANDO BOTÓN DE PÁNICO
            </AppText>
          </View>

          {/* Círculo Central Estático (Sin parpadeo ni agrandamiento) */}
          <View style={styles.circleWrapper}>
            <View style={styles.circle}>
              <AppText style={styles.countdownNumber}>{secondsLeft}</AppText>
              <AppText style={styles.countdownLabel}>SEGUNDOS</AppText>
            </View>
          </View>

          {/* Mensaje de Advertencia Simplificado y en Colores Claros */}
          <View style={styles.warningBox}>
            <AppText style={styles.warningTitle}>⚠️ ATENCIÓN</AppText>
            <AppText style={styles.warningText}>
              Alerta de alta prioridad, se notificará de manera rápida a las entidades su emergencia.
            </AppText>
            
            {/* Mensaje de calma en color amarillo/ámbar */}
            <View style={styles.calmBox}>
              <Ionicons color={Theme.colors.warning} name="information-circle" size={18} />
              <AppText style={styles.calmText}>
                Mantenga la calma, las entidades llegarán rápido.
              </AppText>
            </View>
          </View>

          {/* Botón de Cancelación Inmediata */}
          <Pressable
            accessibilityHint="Cancela el envío de la alerta de pánico"
            accessibilityLabel="Cancelar alerta de pánico"
            accessibilityRole="button"
            onPress={handleCancel}
            style={({ pressed }) => [styles.btnCancel, pressed && styles.btnCancelPressed]}
          >
            <Ionicons color={Theme.colors.textSecondary} name="close-circle" size={22} />
            <AppText style={styles.btnCancelText}>CANCELAR (Me equivoqué)</AppText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: "center",
    backgroundColor: Theme.colors.overlayStrong,
    flex: 1,
    justifyContent: "center",
    padding: Theme.spacing.lg,
  },
  container: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.emergencySoft,
    borderRadius: 24,
    borderWidth: 1.5,
    maxWidth: 400,
    padding: Theme.spacing.xl,
    width: "100%",
    shadowColor: Theme.colors.shadowDeep,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    alignItems: "center",
    gap: 6,
    marginBottom: Theme.spacing.lg,
  },
  title: {
    color: Theme.colors.text,
    fontFamily: Theme.fonts.displayHeavy,
    fontSize: 18,
    letterSpacing: 0.5,
    textAlign: "center",
  },
  circleWrapper: {
    alignItems: "center",
    height: 124,
    justifyContent: "center",
    marginBottom: Theme.spacing.lg,
    width: 124,
  },
  circle: {
    alignItems: "center",
    backgroundColor: Theme.colors.emergency,
    borderColor: Theme.colors.emergencyBright,
    borderRadius: 60,
    borderWidth: 3,
    height: 120,
    justifyContent: "center",
    width: 120,
    shadowColor: Theme.colors.emergency,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  countdownNumber: {
    color: Theme.colors.textOnDark,
    fontFamily: Theme.fonts.displayHeavy,
    fontSize: 48,
    lineHeight: 52,
  },
  countdownLabel: {
    color: Theme.colors.emergencySoft,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1.5,
  },
  warningBox: {
    backgroundColor: Theme.colors.surfaceCool,
    borderColor: Theme.colors.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    marginBottom: Theme.spacing.xl,
    padding: Theme.spacing.md,
    width: "100%",
  },
  warningTitle: {
    color: Theme.colors.emergency,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 13,
    textAlign: "center",
  },
  warningText: {
    color: Theme.colors.textSecondary,
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
  calmBox: {
    alignItems: "center",
    backgroundColor: Theme.colors.warningSoft,
    borderColor: Theme.colors.warningBorder,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  calmText: {
    color: Theme.colors.warningText,
    flex: 1,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
  btnCancel: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceNeutral,
    borderColor: Theme.colors.borderMuted,
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: 20,
    paddingVertical: 14,
    width: "100%",
  },
  btnCancelPressed: {
    backgroundColor: Theme.colors.border,
    transform: [{ scale: 0.98 }],
  },
  btnCancelText: {
    color: Theme.colors.textSecondary,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 15,
  },
});
