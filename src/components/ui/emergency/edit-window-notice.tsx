import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

const EDIT_WINDOW_SEG = 60;
const CARD_VISIBLE_SEG = 5;

/** Aviso tras enviar la alerta: cuenta regresiva de la ventana de edición que se desvanece al terminar. */
export function EditWindowNotice() {
  const [cardVisible, setCardVisible] = useState(true);
  const [secondsRemaining, setSecondsRemaining] = useState(EDIT_WINDOW_SEG);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          Animated.timing(fadeAnim, {
            duration: 600,
            toValue: 0,
            useNativeDriver: true,
          }).start(() => setCardVisible(false));
          return 0;
        }
        if (next === CARD_VISIBLE_SEG) {
          Animated.timing(fadeAnim, {
            duration: (EDIT_WINDOW_SEG - CARD_VISIBLE_SEG) * 1000,
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [fadeAnim]);

  const formatCountdown = (seg: number) => {
    const m = Math.floor(seg / 60);
    const s = seg % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (!cardVisible) return null;

  return (
    <Animated.View style={[styles.editCard, { opacity: fadeAnim }]}>
      <View style={styles.editBadge}>
        <Ionicons color={Theme.colors.primary} name="create-outline" size={18} />
      </View>
      <View style={styles.editCopy}>
        <AppText style={styles.editTitle} variant="bodyStrong">
          Puedes editar esta alerta
        </AppText>
        <AppText style={styles.editSub} variant="caption">
          Tienes{" "}
          <AppText style={styles.editTimer} variant="caption">
            {formatCountdown(secondsRemaining)}
          </AppText>{" "}
          para corregir la descripción desde el historial.
        </AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  editCard: {
    alignItems: "center",
    backgroundColor: Theme.actions.info.bg,
    borderColor: Theme.actions.info.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
    padding: Theme.spacing.md,
  },
  editBadge: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  editCopy: {
    flex: 1,
    gap: 2,
  },
  editTitle: {
    color: Theme.colors.primaryDark,
  },
  editSub: {
    color: Theme.colors.primary,
    lineHeight: 18,
  },
  editTimer: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyBold,
  },
});
