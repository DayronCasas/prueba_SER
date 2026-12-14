import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";

import { EMERGENCY_CONFIG, type EmergencyKey } from "@/src/constants/emergency-config";
import { useAlertFeedback } from "@/src/hooks/use-alert-feedback";
import { useAuth } from "@/src/hooks/use-auth";
import {
  AlertService,
  fetchCurrentLocation,
  profileRequest,
  reverseGeocodeAddress,
  toLoadError,
} from "@/src/services/api";
import type { AlertLocation, CitizenAlert, Evidence, LoadError } from "@/src/types";
import { confirmUserAction } from "@/src/utils/alert-dialog";
import {
  alertDescription,
  canEdit,
  mergeUpdatedAlert,
  resolveEmergencyKey,
  uniqueAlertsNewestFirst,
} from "@/src/utils/alert-history";
import { reportCsv, reportHtml, reportRows } from "@/src/utils/alert-report";
import { reportFilename, shareReportCsv, shareReportPdf } from "@/src/utils/history-report";
import { validateDescription } from "@/src/utils/validators";

const MEDIA_TYPES = ["FOTO", "IMAGE", "IMAGEN", "AUDIO", "VIDEO"];

/** Historial de alertas del ciudadano: carga, edición, cancelación, evidencias y reportes. */
export function useAlertHistory() {
  const { token } = useAuth();
  const alertFeedback = useAlertFeedback();
  const [alerts, setAlerts] = useState<CitizenAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<LoadError | null>(null);

  // --- Edición ---
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAlert, setEditingAlert] = useState<CitizenAlert | null>(null);
  const [editDescription, setEditDescription] = useState("");
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const [editType, setEditType] = useState<EmergencyKey>("security");
  const [editLocation, setEditLocation] = useState<AlertLocation | null>(null);
  const [editAddress, setEditAddress] = useState("");
  const [refreshingLocation, setRefreshingLocation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null); // id de la alerta en proceso

  // --- Reportes y evidencias ---
  const [exporting, setExporting] = useState(false);
  const [evidenceModalVisible, setEvidenceModalVisible] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence[]>([]);

  // Ticker para refrescar el estado del botón editar cada segundo
  const [tick, setTick] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setTick((t) => t + 1), 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const loadHistory = useCallback(async () => {
    if (!token) {
      setError({ isOffline: false, message: "No se encontró una sesión activa." });
      setLoading(false);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const data = await AlertService.getAllAlerts(token);
      setAlerts(uniqueAlertsNewestFirst(data));
    } catch (e) {
      setError(toLoadError(e));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  /** Reporte de las alertas visibles (filtradas) con autor y filtros aplicados. */
  const exportReport = async (format: "CSV" | "PDF", alertsToExport: CitizenAlert[], filters: string) => {
    if (!token || alertsToExport.length === 0) return;
    const isWeb = typeof document !== "undefined";
    const printWindow = format === "PDF" && isWeb ? window.open("", "_blank") : null;
    if (format === "PDF" && isWeb && !printWindow) {
      Alert.alert("Error", "Permite las ventanas emergentes para imprimir el reporte.");
      return;
    }
    setExporting(true);
    try {
      const profile = await profileRequest(token).catch(() => null);
      const author = profile ? `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim() || "Ciudadano" : "Ciudadano";
      const rows = reportRows(alertsToExport, profile);
      const filename = reportFilename();
      if (format === "CSV") await shareReportCsv(reportCsv(rows), filename);
      else await shareReportPdf(reportHtml(rows, author, filters), filename, printWindow);
    } catch (error) {
      printWindow?.close();
      Alert.alert("Error", error instanceof Error ? error.message : `No se pudo generar el reporte ${format}.`);
    } finally {
      setExporting(false);
    }
  };

  const openEvidence = useCallback((evidence: CitizenAlert["evidence"]) => {
    setSelectedEvidence((evidence ?? []).filter((ev) => MEDIA_TYPES.includes(ev.type)));
    setEvidenceModalVisible(true);
  }, []);

  const openEdit = useCallback(async (alert: CitizenAlert) => {
    if (alert.emergencyType?.toUpperCase() === "PANICO") {
      alertFeedback.notifyWarning("Acción no permitida", "Las alertas de pánico no se pueden editar.");
      return;
    }
    setEditingAlert(alert);
    setEditDescription(alertDescription(alert));
    setDescriptionError(null);
    setEditType(resolveEmergencyKey(alert.emergencyType));
    setEditLocation(alert.location ?? null);

    // Mostrar coordenadas de inmediato como fallback mientras se resuelve la dirección
    if (alert.location) {
      const fallback = `${alert.location.latitude.toFixed(5)}, ${alert.location.longitude.toFixed(5)}`;
      setEditAddress(fallback);
      setModalVisible(true);
      // Resolver la dirección en segundo plano y actualizar
      reverseGeocodeAddress(alert.location.latitude, alert.location.longitude)
        .then((address) => setEditAddress(address))
        .catch(() => { /* silencioso: ya se muestra el fallback */ });
    } else {
      setEditAddress("Sin ubicación");
      setModalVisible(true);
    }
  }, [alertFeedback]);

  const changeDescription = (val: string) => {
    setEditDescription(val);
    if (descriptionError) setDescriptionError(null);
  };

  const refreshLocation = async () => {
    setRefreshingLocation(true);
    try {
      const { coords, address } = await fetchCurrentLocation();
      setEditLocation({ latitude: coords.lat, longitude: coords.lng });
      setEditAddress(address);
    } catch {
      alertFeedback.notifyWarning("Error de ubicación", "No se pudo obtener la ubicación. Verifica los permisos.");
    } finally {
      setRefreshingLocation(false);
    }
  };

  const saveEdit = async () => {
    if (!editingAlert || !token) return;

    // Validación: descripción — mismas reglas que al crear (caracteres + lenguaje).
    const err = validateDescription(editDescription);
    if (err) {
      setDescriptionError(err);
      return;
    }

    // Ventana de edición expirada: el backend aceptaría el PUT, pero la regla de negocio
    // es no permitirlo desde el frontend.
    if (!canEdit(editingAlert)) {
      alertFeedback.notifyEditExpired();
      setModalVisible(false);
      return;
    }

    setSaving(true);
    try {
      const payload: CitizenAlert = {
        ...editingAlert,
        emergencyType: EMERGENCY_CONFIG[editType].apiType,
        location: editLocation ?? editingAlert.location,
        evidence:
          editDescription.trim() !== ""
            ? [{ type: "TEXTO", content: editDescription.trim(), description: "Descripción textual de la emergencia" }]
            : [],
      };

      const updated = await AlertService.updateAlert(editingAlert.id, payload, token);
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? mergeUpdatedAlert(a, updated) : a)));
      setModalVisible(false);
      alertFeedback.notifyUpdated();
    } catch {
      alertFeedback.notifyUpdateError();
    } finally {
      setSaving(false);
    }
  };

  // Cancelación lógica — PATCH /api/alerts/{id}/cancel. El backend valida que el emisor
  // coincida con el usuario del token y que la alerta no esté ya cancelada o resuelta.
  const cancelAlertNow = async (alert: CitizenAlert) => {
    if (!token) return;
    setCancelling(alert.id);
    try {
      const cancelled = await AlertService.cancelAlert(alert.id, token);
      setAlerts((prev) =>
        prev.map((a) => (a.id === cancelled.id ? cancelled : a))
      );
      alertFeedback.notifyCancelled();
    } catch {
      alertFeedback.notifyCancelError();
    } finally {
      setCancelling(null);
    }
  };

  // Confirmación explícita antes de cancelar (acción irreversible).
  const confirmCancel = (alert: CitizenAlert) => {
    confirmUserAction(
      "Cancelar alerta",
      "¿Estás seguro? La alerta quedará como Cancelada y no podrás revertirlo.",
      () => cancelAlertNow(alert)
    );
  };

  return {
    alerts,
    loading,
    error,
    loadHistory,
    tick,
    cancelling,
    confirmCancel,
    exporting,
    exportReport,
    evidence: {
      visible: evidenceModalVisible,
      items: selectedEvidence,
      open: openEvidence,
      close: () => setEvidenceModalVisible(false),
    },
    edit: {
      visible: modalVisible,
      description: editDescription,
      descriptionError,
      type: editType,
      address: editAddress,
      refreshingLocation,
      saving,
      open: openEdit,
      close: () => setModalVisible(false),
      changeDescription,
      changeType: setEditType,
      refreshLocation,
      save: saveEdit,
    },
  };
}
