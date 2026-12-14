import { API_PATHS } from "@/src/constants/config";
import type { CitizenDispatchedUnit, Incident, IncidentLocation } from "@/src/types";
import {
  type JsonObject,
  optionalNumber,
  optionalObject,
  optionalString,
  parseList,
  requireObject,
  requireString,
  unwrapData,
} from "@/src/utils/contract";
import { ApiError, apiRequest } from "./api-client";

function parseLocation(data: JsonObject | undefined): IncidentLocation | undefined {
  if (!data) return undefined;
  const lat = optionalNumber(data, "lat");
  const lng = optionalNumber(data, "lng");
  return lat === undefined || lng === undefined ? undefined : { lat, lng };
}

function parseUnit(payload: unknown): CitizenDispatchedUnit {
  const data = requireObject(payload, "unidad");
  return {
    resourceId: requireString(data, "resourceId"),
    identifier: optionalString(data, "identifier"),
    currentStatus: optionalString(data, "currentStatus") ?? "",
    distanceKm: optionalNumber(data, "distanceKm"),
    estimatedMinutes: optionalNumber(data, "estimatedMinutes"),
    originLocation: parseLocation(optionalObject(data, "originLocation")),
  };
}

function parseResolution(data: JsonObject): string | undefined {
  const resolution = optionalObject(data, "finalResolution");
  if (!resolution) return optionalString(data, "finalResolution");
  return optionalString(resolution, "additionalDescription") || optionalString(resolution, "type");
}

function parseIncident(payload: unknown): Incident {
  const data = requireObject(payload, "incidente");
  const operator = optionalObject(data, "assignedOperator");
  return {
    id: requireString(data, "id"),
    trackingCode: optionalString(data, "trackingCode"),
    currentStatus: optionalString(data, "currentStatus"),
    assignedOperator: operator && {
      id: optionalString(operator, "id"),
      fullName: optionalString(operator, "fullName"),
    },
    assignedUnits: Array.isArray(data.assignedUnits)
      ? parseList(data.assignedUnits, parseUnit, "assignedUnits")
      : [],
    location: parseLocation(optionalObject(data, "location")),
    finalResolution: parseResolution(data),
  };
}

export const IncidentService = {
  /**
   * Endpoint autorizado para ciudadanos: incidentes vinculados a su alerta (el original va
   * antes que sus derivados). Lista vacía si todavía no existe ninguno.
   */
  getByAlertId: async (alertId: string, token: string): Promise<Incident[]> => {
    try {
      return await apiRequest(
        `${API_PATHS.incident}/alert/${encodeURIComponent(alertId)}`,
        (payload) => parseList(unwrapData(payload), parseIncident, "incidentes"),
        { method: "GET", token },
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return [];
      throw error;
    }
  },
};
