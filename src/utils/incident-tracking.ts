import type { CitizenDispatchedUnit, Incident, MapUnitMarker } from "@/src/types";
import { Theme } from "@/src/constants/theme";

/** Etiqueta y colores por estado táctico de la unidad despachada; las claves son los valores del backend. */
export const TACTICAL_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  DESPACHADO: { label: "Despachada", color: Theme.tones.skyDeep.fg, bg: Theme.tones.skyDeep.bg },
  EN_RUTA: { label: "En ruta", color: Theme.tones.emerald.fg, bg: Theme.tones.emerald.bg },
  EN_ESCENA: { label: "En escena", color: Theme.tones.violet.fg, bg: Theme.tones.violet.bg },
  TRASLADO: { label: "En traslado", color: Theme.tones.orange.fg, bg: Theme.tones.orange.bg },
  DISPONIBLE: { label: "Finalizada", color: Theme.tones.slate.fg, bg: Theme.tones.slate.bg },
};

export function tacticalLabel(status?: string) {
  return TACTICAL_LABELS[(status || "").toUpperCase()] ?? {
    label: status || "Despachada",
    color: Theme.tones.skyDeep.fg,
    bg: Theme.tones.skyDeep.bg,
  };
}

/** Pasos del seguimiento (recibida → tomada → despachada → en camino → cerrada). */
export function computeTimelineSteps(incident: Incident | null, displayDate: string) {
  const status = (incident?.currentStatus || "").toUpperCase();
  const hasOperator = Boolean(incident?.assignedOperator?.fullName || incident?.assignedOperator?.id);
  const units = incident?.assignedUnits || [];
  const hasUnits = units.length > 0;
  const anyEnRoute = units.some((u) => ["EN_RUTA", "EN_ESCENA", "TRASLADO"].includes((u.currentStatus || "").toUpperCase()));
  const anyOnScene = units.some((u) => ["EN_ESCENA", "TRASLADO"].includes((u.currentStatus || "").toUpperCase()));
  const isClosed = status === "CERRADO" || status === "RESUELTO";

  return [
    {
      key: "sent",
      label: "Alerta recibida",
      detail: displayDate,
      done: true,
    },
    {
      key: "taken",
      label: hasOperator ? "Tomada por operador" : "Esperando operador",
      detail: incident?.assignedOperator?.fullName
        ? `Atendido por ${incident.assignedOperator.fullName}`
        : "Tu emergencia está siendo evaluada por la central.",
      done: hasOperator || status === "EN_ATENCION" || isClosed,
    },
    {
      key: "dispatched",
      label: hasUnits ? "Unidad despachada" : "Asignación de unidad",
      detail: hasUnits
        ? `${units.length} unidad${units.length === 1 ? "" : "es"} asignada${units.length === 1 ? "" : "s"}`
        : "Pendiente de despacho operativo.",
      done: hasUnits || isClosed,
    },
    {
      key: "en_route",
      label: anyOnScene ? "Unidad en escena" : "Unidad en camino",
      detail: anyOnScene
        ? "La unidad llegó al lugar del incidente."
        : anyEnRoute
          ? "La unidad se dirige hacia tu ubicación."
          : "Esperando confirmación de salida.",
      done: anyEnRoute || anyOnScene || isClosed,
    },
    {
      key: "closed",
      label: "Emergencia cerrada",
      detail: isClosed
        ? incident?.finalResolution || "Incidente finalizado."
        : "Seguimiento activo en tiempo real.",
      done: isClosed,
    },
  ];
}

export type TimelineStep = ReturnType<typeof computeTimelineSteps>[number];

/** Marcadores de mapa para las unidades con ubicación de origen. */
export function toUnitMarkers(units: CitizenDispatchedUnit[]): MapUnitMarker[] {
  return units.flatMap((u) => {
    if (!u.originLocation) return [];
    return [
      {
        id: u.resourceId,
        latitude: u.originLocation.lat,
        longitude: u.originLocation.lng,
        title: u.identifier || "Unidad de auxilio",
        description:
          u.estimatedMinutes != null
            ? `ETA ~${u.estimatedMinutes} min${u.distanceKm != null ? ` · ${u.distanceKm.toFixed(1)} km` : ""}`
            : u.currentStatus,
      },
    ];
  });
}
