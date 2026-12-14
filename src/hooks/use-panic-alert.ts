import * as Haptics from "expo-haptics";
import { router, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { useToast } from "@/src/components/common";
import type { HomeProfileStatus } from "@/src/components/ui/home/home-welcome-header";
import { useAuth } from "@/src/hooks/use-auth";
import { usePenalty } from "@/src/hooks/use-penalty";
import { AlertService, fetchCurrentLocation, isNetworkError, profileRequest } from "@/src/services/api";
import type { AlertRequest, UserProfileResponse } from "@/src/types";
import {
  getPanicCooldownState,
  type PanicCooldownState,
  recordPanicActivation,
} from "@/src/utils/panic-storage";

/**
 * Inicio: perfil del ciudadano (saludo y emisor de la alerta) y botón de pánico
 * con su periodo de espera, confirmación y envío.
 */
export function usePanicAlert() {
  const { token } = useAuth();
  const { accessAllowed } = usePenalty();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [profileStatus, setProfileStatus] = useState<HomeProfileStatus>("loading");
  const [refreshing, setRefreshing] = useState(false);
  const [panicModalVisible, setPanicModalVisible] = useState(false);
  const [panicCooldown, setPanicCooldown] = useState<PanicCooldownState>({
    isLocked: false,
    remainingMs: 0,
    hours: 0,
    minutes: 0,
    formattedTime: "",
  });

  const refreshCooldown = useCallback(async (userId?: string) => {
    const state = await getPanicCooldownState(userId);
    setPanicCooldown(state);
  }, []);

  const loadProfile = useCallback(async () => {
    if (!token) return;
    setProfileStatus("loading");
    try {
      const p = await profileRequest(token);
      setProfile(p);
      setProfileStatus("online");
      if (p?.id) {
        await refreshCooldown(p.id);
      }
    } catch (error) {
      setProfileStatus(isNetworkError(error) ? "offline" : "error");
    }
  }, [refreshCooldown, token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Actualizar el estado del cooldown cada 30 segundos para refrescar el minutero
  useEffect(() => {
    const interval = setInterval(() => {
      refreshCooldown(profile?.id);
    }, 30000);
    return () => clearInterval(interval);
  }, [profile?.id, refreshCooldown]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    await refreshCooldown(profile?.id);
    setRefreshing(false);
  };

  const handlePanicPress = () => {
    if (!accessAllowed) {
      showToast({
        title: "Cuenta bloqueada",
        message: "No puedes reportar emergencias mientras tu cuenta esté sancionada.",
        type: "error",
      });
      return;
    }

    if (panicCooldown.isLocked) {
      showToast({
        title: "Botón de pánico en espera",
        message: `Podrás volver a usar el botón de pánico en ${panicCooldown.formattedTime}.`,
        type: "warning",
      });
      return;
    }

    setPanicModalVisible(true);
  };

  const handleLockedPanicPress = () => {
    showToast({
      title: "Pánico bloqueado (5 Horas)",
      message: `Para evitar saturación de las centrales, el botón estará disponible en ${panicCooldown.formattedTime}.`,
      type: "info",
    });
  };

  const handleCancelPanic = () => {
    setPanicModalVisible(false);
    showToast({
      title: "Activación cancelada",
      message: "No se envió ninguna alerta.",
      type: "info",
    });
  };

  const handleConfirmPanic = useCallback(async () => {
    setPanicModalVisible(false);
    if (!token) {
      showToast({
        title: "Error de sesión",
        message: "Inicia sesión para enviar una alerta.",
        type: "error",
      });
      return;
    }

    showToast({
      title: "Enviando alerta de pánico",
      message: "Notificando a la Policía Nacional y Serenazgo...",
      type: "warning",
    });

    let coords = { lat: -13.0781, lng: -76.3861 };
    let address = "San Vicente de Cañete, Lima, Perú";

    try {
      const locPromise = fetchCurrentLocation();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Timeout GPS")), 1500)
      );
      const loc = await Promise.race([locPromise, timeoutPromise]);
      if (loc.coords.lat && loc.coords.lng) {
        coords = loc.coords;
      }
      if (loc.address) {
        address = loc.address;
      }
    } catch {
      // Fallback a coordenadas por defecto
    }

    try {
      let senderId = profile?.id;
      if (!senderId && token) {
        try {
          const p = await profileRequest(token);
          setProfile(p);
          senderId = p?.id;
        } catch {
          // fallback
        }
      }

      const payload: AlertRequest = {
        reporterUserId: senderId || "60f7b1b3b3b3b3b3b3b3b3b3",
        emergencyType: "PANICO",
        location: {
          latitude: coords.lat,
          longitude: coords.lng,
          address,
        },
        priority: "CRITICA",
        status: "PENDIENTE",
        evidence: [
          {
            type: "TEXTO",
            content: "Alerta de pánico activada",
            description: "Activación de Botón de Pánico Móvil (1-Toque)",
          },
        ],
      };

      const res = await AlertService.createAlert(payload, token);

      // Guardar el bloqueo de 12 horas en almacenamiento persistente
      await recordPanicActivation(senderId);
      await refreshCooldown(senderId);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

      // Redirigir directamente al resumen
      router.replace({
        pathname: "/summary",
        params: {
          type: "panic",
          address,
          description: "Alerta de pánico activada de forma inmediata.",
          date: new Date().toLocaleString("es-PE"),
          lat: String(coords.lat),
          lng: String(coords.lng),
          alertId: res?.alert?.id || "",
          incidentId: res?.incidentId || res?.alert?.incidentId || "",
        },
      } as Href);
    } catch (err: unknown) {
      console.error("❌ Error al enviar alerta de pánico:", err);
      showToast({
        title: "Error al enviar",
        message: (err instanceof Error && err.message) || "No se pudo conectar con el servidor.",
        type: "error",
      });
    }
  }, [profile?.id, refreshCooldown, showToast, token]);

  return {
    profile,
    profileStatus,
    loadProfile,
    refreshing,
    handleRefresh,
    panicCooldown,
    panicModalVisible,
    handlePanicPress,
    handleLockedPanicPress,
    handleCancelPanic,
    handleConfirmPanic,
  };
}
