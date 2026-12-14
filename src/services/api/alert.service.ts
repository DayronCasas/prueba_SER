import { API_PATHS } from "@/src/constants/config";
import type { AlertLocation, AlertRequest, CitizenAlert, CreatedAlert, Evidence } from "@/src/types";
import {
  type JsonObject,
  isJsonObject,
  optionalNumber,
  optionalObject,
  optionalString,
  parseList,
  requireObject,
  requireString,
} from "@/src/utils/contract";
import { apiRequest } from "./api-client";

const basePath = API_PATHS.alerts;

function parseLocation(data: JsonObject | undefined): AlertLocation | undefined {
  if (!data) return undefined;
  const latitude = optionalNumber(data, "latitude");
  const longitude = optionalNumber(data, "longitude");
  if (latitude === undefined || longitude === undefined) return undefined;
  return {
    latitude,
    longitude,
    address: optionalString(data, "address"),
    reference: optionalString(data, "reference"),
  };
}

function parseEvidence(payload: unknown): Evidence {
  const data = requireObject(payload, "evidencia");
  return {
    type: optionalString(data, "type") ?? "",
    content: optionalString(data, "content") ?? "",
    description: optionalString(data, "description"),
    createdAt: optionalString(data, "createdAt"),
  };
}

// Solo `id` es imprescindible: una alerta antigua con campos nulos no debe ocultar todo el historial.
function parseAlert(payload: unknown): CitizenAlert {
  const data = requireObject(payload, "alerta");
  return {
    id: requireString(data, "id"),
    reporterUserId: optionalString(data, "reporterUserId") ?? "",
    emergencyType: optionalString(data, "emergencyType") ?? "",
    location: parseLocation(optionalObject(data, "location")),
    evidence: Array.isArray(data.evidence) ? parseList(data.evidence, parseEvidence, "evidence") : [],
    status: optionalString(data, "status") ?? "",
    priority: optionalString(data, "priority") ?? "",
    createdAt: optionalString(data, "createdAt"),
    updatedAt: optionalString(data, "updatedAt"),
    incidentId: optionalString(data, "incidentId"),
  };
}

/** Las listas del backend llegan como { alert, incidentId }. */
function parseListedAlert(payload: unknown): CitizenAlert {
  const data = requireObject(payload, "alerta");
  if (!isJsonObject(data.alert)) return parseAlert(data);
  const alert = parseAlert(data.alert);
  return { ...alert, incidentId: optionalString(data, "incidentId") ?? alert.incidentId };
}

// La alerta ya quedó registrada: si falta su detalle no se informa como un envío fallido.
function parseCreatedAlert(payload: unknown): CreatedAlert {
  const data = requireObject(payload, "alerta creada");
  return {
    alert: isJsonObject(data.alert) ? parseAlert(data.alert) : undefined,
    incidentId: optionalString(data, "incidentId"),
  };
}

export const AlertService = {
  createAlert: (alert: AlertRequest, token: string): Promise<CreatedAlert> =>
    apiRequest(basePath, parseCreatedAlert, { method: "POST", token, body: JSON.stringify(alert) }),

  getAllAlerts: (token: string): Promise<CitizenAlert[]> =>
    apiRequest(basePath, (payload) => parseList(payload, parseListedAlert, "alertas"), { method: "GET", token }),

  updateAlert: (id: string, alert: CitizenAlert, token: string): Promise<CitizenAlert> =>
    apiRequest(`${basePath}/${id}`, parseAlert, { method: "PUT", token, body: JSON.stringify(alert) }),

  /**
   * Cancelación por el ciudadano emisor.
   * Usa el endpoint dedicado PATCH /api/alerts/{id}/cancel
   * que valida en el backend que el token pertenece al emisor.
   */
  cancelAlert: (alertId: string, token: string): Promise<CitizenAlert> =>
    apiRequest(`${basePath}/${alertId}/cancel`, parseAlert, { method: "PATCH", token }),
};
