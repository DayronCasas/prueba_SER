import type { Incident } from "@/src/types";
import { computeTimelineSteps, tacticalLabel, toUnitMarkers } from "@/src/utils/incident-tracking";

describe("seguimiento del incidente", () => {
  it("sin incidente solo marca la alerta recibida", () => {
    const steps = computeTimelineSteps(null, "29/11/2026");
    expect(steps.map((s) => s.done)).toEqual([true, false, false, false, false]);
    expect(steps[0].detail).toBe("29/11/2026");
  });

  it("operador y unidad en ruta avanzan los pasos; cerrado completa todo", () => {
    const enRoute: Incident = {
      id: "i-1",
      currentStatus: "EN_ATENCION",
      assignedOperator: { fullName: "Luis Ramos" },
      assignedUnits: [{ resourceId: "r1", currentStatus: "EN_RUTA" }],
    };
    expect(computeTimelineSteps(enRoute, "").map((s) => s.done)).toEqual([true, true, true, true, false]);
    expect(computeTimelineSteps({ id: "i-1", currentStatus: "CERRADO", assignedUnits: [] }, "").every((s) => s.done)).toBe(true);
  });

  it("estado táctico conocido o el texto del backend", () => {
    expect(tacticalLabel("en_ruta").label).toBe("En ruta");
    expect(tacticalLabel("REPLIEGUE").label).toBe("REPLIEGUE");
    expect(tacticalLabel(undefined).label).toBe("Despachada");
  });

  it("solo las unidades con origen generan marcador", () => {
    const markers = toUnitMarkers([
      { resourceId: "r1", identifier: "Serenazgo 12", currentStatus: "EN_RUTA", estimatedMinutes: 4, distanceKm: 1.25, originLocation: { lat: -13, lng: -76 } },
      { resourceId: "r2", currentStatus: "DESPACHADO" },
    ]);
    expect(markers).toEqual([{ id: "r1", latitude: -13, longitude: -76, title: "Serenazgo 12", description: "ETA ~4 min · 1.3 km" }]);
  });
});
