import { findEmergencyKey, type EmergencyKey } from "@/src/constants/emergency-config";
import type { CitizenAlert } from "@/src/types";

/** Tiempo máximo en ms para permitir edición tras crear la alerta (1 minuto). */
export const EDIT_WINDOW_MS = 60_000;

/**
 * Parsea el timestamp del backend.
 * El backend manda la hora en zona Perú (UTC-5) sin indicador de zona,
 * ej: "2026-06-29T13:00:47". Sin modificarlo, JS lo interpreta como hora
 * local del dispositivo — que también está en Perú — quedando correcto.
 */
export function parseAlertDate(raw?: string): Date | null {
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Segundos que quedan de la ventana de edición (0 si ya venció). */
export function editSecondsLeft(alert: CitizenAlert, now = Date.now()): number {
  const createdAtMs = parseAlertDate(alert.createdAt)?.getTime() ?? 0;
  return Math.max(0, Math.floor((EDIT_WINDOW_MS - (now - createdAtMs)) / 1000));
}

/** Las alertas de pánico no se editan; el resto solo durante el primer minuto. */
export function canEdit(alert: CitizenAlert, now = Date.now()): boolean {
  if (alert.emergencyType?.toUpperCase() === "PANICO") return false;
  if (!alert.createdAt) return false;
  const createdAtMs = parseAlertDate(alert.createdAt)?.getTime() ?? 0;
  return now - createdAtMs < EDIT_WINDOW_MS;
}

/** Clave de EMERGENCY_CONFIG para el tipo del backend; un tipo desconocido se muestra como seguridad. */
export function resolveEmergencyKey(type?: string): EmergencyKey {
  return findEmergencyKey(type) ?? "security";
}

/** Texto libre de la alerta (evidencia TEXTO). */
export function alertDescription(alert: CitizenAlert): string {
  return alert.evidence?.find((ev) => ev.type === "TEXTO")?.content ?? "";
}

/**
 * Una entrada por id (la primera: el backend envía antes el incidente original que sus derivados),
 * de la más reciente a la más antigua.
 */
export function uniqueAlertsNewestFirst(alerts: CitizenAlert[]): CitizenAlert[] {
  const unique = new Map<string, CitizenAlert>();
  alerts.forEach((alert) => {
    if (!unique.has(alert.id)) unique.set(alert.id, alert);
  });
  return Array.from(unique.values()).sort((a, b) => {
    const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tB - tA;
  });
}

/** Alerta editada: conserva lo que el PUT puede no devolver (sin incidente desaparecería el botón Chat). */
export function mergeUpdatedAlert(current: CitizenAlert, updated: CitizenAlert): CitizenAlert {
  return {
    ...updated,
    createdAt: updated.createdAt ?? current.createdAt,
    incidentId: updated.incidentId ?? current.incidentId,
    location: updated.location ?? current.location,
  };
}

/** Parámetros de la ruta /summary en modo seguimiento. */
export function trackingParams(alert: CitizenAlert) {
  return {
    type: resolveEmergencyKey(alert.emergencyType),
    address: alert.location?.address || "",
    description: alertDescription(alert),
    date: alert.createdAt ? new Date(alert.createdAt).toLocaleString("es-PE") : "",
    lat: alert.location?.latitude != null ? String(alert.location.latitude) : "",
    lng: alert.location?.longitude != null ? String(alert.location.longitude) : "",
    alertId: alert.id || "",
    incidentId: alert.incidentId || "",
    trackingMode: "1",
  };
}
