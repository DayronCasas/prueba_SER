import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton, AppText, LoadErrorState, SheetHandle } from "@/src/components/common";
import { AuthBrand } from "@/src/components/ui/auth/auth-brand";
import { authFormSheetStyle, authHeroStyle } from "@/src/components/ui/auth/auth-layout-styles";
import { AuthScreenChrome } from "@/src/components/ui/auth/auth-screen-chrome";
import { Motion } from "@/src/constants/motion";
import { Theme } from "@/src/constants/theme";
import { registrationStatusRequest, toLoadError } from "@/src/services/api";
import type { LoadError } from "@/src/types";
import { clearPendingRegistration, loadPendingRegistration } from "@/src/utils/pending-registration-storage";

const POLL_MS = 5_000;

export function RegisterPendingScreen() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState("PENDIENTE_APROBACION");
  const [message, setMessage] = useState("Tu solicitud está en revisión.");
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<LoadError | null>(null);

  const check = useCallback(async () => {
    const creds = await loadPendingRegistration();
    if (!creds) {
      setMessage("No hay una solicitud en espera. Vuelve a iniciar sesión.");
      setLoading(false);
      return;
    }
    try {
      const response = await registrationStatusRequest(creds);
      setError(null);
      setStatus(response.status);
      setMessage(response.message);
      setRejectionReason(response.rejectionReason ?? null);
      if (response.status.toUpperCase() === "ACTIVO") {
        await clearPendingRegistration();
      }
    } catch (requestError) {
      setError(toLoadError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void check();
    const id = setInterval(() => {
      void check();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [check]);

  const active = status.toUpperCase() === "ACTIVO";
  const rejected = status.toUpperCase() === "RECHAZADO";

  return (
    <AuthScreenChrome variant="register">
      <Animated.View entering={Motion.authHero} style={authHeroStyle.hero}>
        <Pressable
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => router.replace("/")}
          style={styles.backBtn}
        >
          <Ionicons color={Theme.colors.textOnDark} name="arrow-back" size={22} />
          <AppText tone="light" variant="bodyStrong">
            Volver
          </AppText>
        </Pressable>
        <AuthBrand tagline="Registro ciudadano" tone="light" />
        <AppText style={styles.heroTitle} tone="light" variant="heroDisplay">
          {active ? "Cuenta habilitada" : rejected ? "Solicitud rechazada" : "Cuenta en revisión"}
        </AppText>
      </Animated.View>

      <Animated.View
        entering={Motion.authSheet}
        style={authFormSheetStyle(insets.bottom, { anchored: false })}
      >
        <SheetHandle />
        <View style={styles.body}>
          <View style={styles.iconWrap}>
            <Ionicons
              color={active ? Theme.colors.success : rejected ? Theme.colors.danger : Theme.colors.primary}
              name={active ? "checkmark-circle" : rejected ? "close-circle" : "time-outline"}
              size={48}
            />
          </View>
          {error ? (
            <LoadErrorState error={error} onRetry={check} />
          ) : (
            <AppText style={styles.message} variant="body">
              {loading ? "Consultando estado…" : message}
            </AppText>
          )}
          {rejected && rejectionReason ? (
            <AppText tone="muted" variant="caption">
              Motivo: {rejectionReason}
            </AppText>
          ) : null}
          {!active && !rejected ? (
            <AppText tone="muted" variant="caption">
              Te avisaremos por correo si lo registraste. También puedes volver más tarde e iniciar sesión.
            </AppText>
          ) : null}
          <AppButton
            onPress={() => router.replace("/")}
            title={active ? "Iniciar sesión" : "Volver al inicio"}
          />
        </View>
      </Animated.View>
    </AuthScreenChrome>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    marginBottom: Theme.spacing.sm,
    minHeight: 44,
  },
  heroTitle: { marginTop: Theme.spacing.md, maxWidth: 340 },
  body: { gap: Theme.spacing.md, paddingVertical: Theme.spacing.md },
  iconWrap: { alignItems: "center" },
  message: { textAlign: "center" },
});
