import { Href, router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";

import { EMERGENCY_CONFIG, type EmergencyKey } from "@/src/constants/emergency-config";
import { useAlertFeedback } from "@/src/hooks/use-alert-feedback";
import { useAuth } from "@/src/hooks/use-auth";
import { AlertService, ApiError, fetchCurrentLocation, profileRequest, toLoadError } from "@/src/services/api";
import type { AlertRequest, LoadError, LocalEvidence, UserProfileResponse } from "@/src/types";
import { confirmUserAction } from "@/src/utils/alert-dialog";
import { enqueuePendingEvidence } from "@/src/utils/evidence-queue";
import { isDeviceOnline } from "@/src/utils/network-status";
import { validateDescription } from "@/src/utils/validators";

/**
 * Paso "Confirmar" del flujo de emergencia: perfil del emisor, ubicación, descripción
 * y envío de la alerta (las evidencias quedan en cola para subirse en segundo plano).
 */
export function useEmergencyReport(type: EmergencyKey | undefined, localEvidence: LocalEvidence[]) {
  const { token } = useAuth();
  const alertFeedback = useAlertFeedback();
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<LoadError | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [addressText, setAddressText] = useState("Obteniendo ubicación...");

  const loadProfile = useCallback(async () => {
    setProfileError(null);
    if (!token) {
      setLoadingProfile(false);
      return;
    }

    setLoadingProfile(true);
    try {
      setProfile(await profileRequest(token));
    } catch (error) {
      setProfileError(toLoadError(error));
    } finally {
      setLoadingProfile(false);
    }
  }, [token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const loadLocation = useCallback(async () => {
    setLoadingLocation(true);
    setAddressText("Obteniendo ubicación...");

    try {
      const { coords, address } = await fetchCurrentLocation();
      setCoordinates(coords);
      setAddressText(address);
    } catch (error) {
      console.error("Error al obtener ubicación:", error);
      setCoordinates(null);
      setAddressText(error instanceof Error ? error.message : "No se pudo obtener la ubicación.");
    } finally {
      setLoadingLocation(false);
    }
  }, []);

  useEffect(() => {
    loadLocation();
  }, [loadLocation]);

  const fail = (msg: string) => {
    setSendError(msg);
    alertFeedback.notifyCreateError(msg);
  };

  const sendAlert = async () => {
    if (sending) return;
    setSendError(null);

    // Conectividad: el POST /api/alerts necesita conexión activa. Solo aplica en nativo (no web).
    if (Platform.OS !== "web" && !(await isDeviceOnline())) {
      fail("Verifica tu conexión. Se necesita internet para enviar la alerta.");
      return;
    }

    // Ubicación obligatoria: el backend tiene @NotNull @Valid en la ubicación.
    if (!coordinates) {
      fail(
        Platform.OS === "web"
          ? "Permite el acceso a la ubicación en el navegador y pulsa Actualizar."
          : "Aún no se ha obtenido la ubicación. Activa el GPS y pulsa Actualizar.",
      );
      return;
    }

    // Sesión activa: POST /api/alerts requiere JWT válido.
    if (!token) {
      fail("No estás autenticado. Vuelve a iniciar sesión.");
      router.replace("/" as Href);
      return;
    }

    // Perfil del emisor: se reintenta obtenerlo si aún no está cargado.
    let senderId = profile?.id;
    if (!senderId) {
      try {
        const refreshedProfile = await profileRequest(token);
        setProfile(refreshedProfile);
        setProfileError(null);
        senderId = refreshedProfile.id;
      } catch {
        fail("No se pudo obtener tu perfil. Intenta de nuevo.");
        return;
      }
    }

    // Descripción: sanitización antes de enviarla como evidencia TEXTO.
    const descriptionError = validateDescription(description);
    if (descriptionError) {
      setDescriptionError(descriptionError);
      return;
    }

    setSending(true);

    const payload: AlertRequest = {
      reporterUserId: senderId,
      emergencyType: EMERGENCY_CONFIG[type ?? "security"].apiType,
      location: { latitude: coordinates.lat, longitude: coordinates.lng },
      priority: "ALTA",
      status: "PENDIENTE",
      evidence:
        description.trim() !== ""
          ? [{ type: "TEXTO", content: description.trim(), description: "Descripción textual de la emergencia" }]
          : [],
    };

    try {
      const response = await AlertService.createAlert(payload, token);
      const incidentId = response.incidentId;
      const alertId = response.alert?.id;

      if (localEvidence.length > 0 && alertId) {
        try {
          await enqueuePendingEvidence({ alertId, files: localEvidence, attempts: 0 });
        } catch (storageErr) {
          console.error("Error al guardar en AsyncStorage:", storageErr);
        }
      }
      const currentDate = new Date().toLocaleString("es-PE", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit",
      });

      alertFeedback.notifyCreated();

      router.replace({
        pathname: "/summary",
        params: {
          type: type ?? "security",
          address: addressText,
          description,
          date: currentDate,
          lat: coordinates.lat,
          lng: coordinates.lng,
          incidentId,
          alertId,
        },
      });
    } catch (error) {
      let message = error instanceof Error ? error.message : "No se pudo conectar con el API Gateway.";

      // El gateway devuelve 403 si el rol no es CIUDADANO y 401 si el JWT expiró o es inválido.
      if (error instanceof ApiError) {
        if (error.status === 403) {
          message = "Tu cuenta no puede crear alertas. Inicia sesión con un usuario ciudadano (registro en la app).";
        } else if (error.status === 401) {
          message = "Vuelve a iniciar sesión e intenta de nuevo.";
        }
      }

      fail(message);
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  const confirmSend = () => {
    if (sending) return;
    confirmUserAction("Confirmar emergencia", "¿Estás seguro de que deseas enviar esta alerta?", sendAlert);
  };

  const changeDescription = (val: string) => {
    setDescription(val);
    if (descriptionError) setDescriptionError(null);
  };

  return {
    profile,
    loadingProfile,
    profileError,
    loadProfile,
    coordinates,
    addressText,
    loadingLocation,
    loadLocation,
    description,
    descriptionError,
    changeDescription,
    sendError,
    sending,
    confirmSend,
    readyToSend: !!coordinates && !loadingLocation && !loadingProfile,
  };
}
