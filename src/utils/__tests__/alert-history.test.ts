import { EMERGENCY_CONFIG, EMERGENCY_KEYS } from "@/src/constants/emergency-config";
import type { CitizenAlert } from "@/src/types";
import {
  canEdit,
  editSecondsLeft,
  mergeUpdatedAlert,
  resolveEmergencyKey,
  trackingParams,
  uniqueAlertsNewestFirst,
} from "@/src/utils/alert-history";

const alert = (over: Partial<CitizenAlert>): CitizenAlert => ({
  id: "a-1",
  reporterUserId: "u-1",
  emergencyType: "SEGURIDAD",
  location: { latitude: -13, longitude: -76 },
  evidence: [],
  status: "PENDIENTE",
  priority: "ALTA",
  ...over,
});

describe("ventana de edición", () => {
  const now = Date.parse("2026-11-29T10:00:30");

  it("permite editar durante el primer minuto, salvo pánico", () => {
    const recent = alert({ createdAt: "2026-11-29T10:00:00" });
    expect(canEdit(recent, now)).toBe(true);
    expect(editSecondsLeft(recent, now)).toBe(30);
    expect(canEdit({ ...recent, emergencyType: "PANICO" }, now)).toBe(false);
  });

  it("vence al minuto o sin fecha", () => {
    expect(canEdit(alert({ createdAt: "2026-11-29T09:59:00" }), now)).toBe(false);
    expect(editSecondsLeft(alert({ createdAt: "2026-11-29T09:59:00" }), now)).toBe(0);
    expect(canEdit(alert({}), now)).toBe(false);
  });
});

it("resolveEmergencyKey mapea el tipo del backend y cae en seguridad", () => {
  expect(resolveEmergencyKey("salud")).toBe("health");
  expect(resolveEmergencyKey("desconocido")).toBe("security");
  expect(resolveEmergencyKey(undefined)).toBe("security");
});

it("cada tipo de emergencia conserva el valor que espera el backend", () => {
  expect(EMERGENCY_KEYS.map((key) => EMERGENCY_CONFIG[key].apiType)).toEqual(["SEGURIDAD", "SALUD", "INCENDIO", "PANICO"]);
  EMERGENCY_KEYS.forEach((key) => expect(resolveEmergencyKey(EMERGENCY_CONFIG[key].apiType)).toBe(key));
});

it("trackingParams abre el seguimiento con los datos de la alerta", () => {
  const tracked = alert({ emergencyType: "INCENDIO", incidentId: "i-1", evidence: [{ type: "TEXTO", content: "Humo" }] });
  expect(trackingParams(tracked)).toEqual({
    type: "fire",
    address: "",
    description: "Humo",
    date: "",
    lat: "-13",
    lng: "-76",
    alertId: "a-1",
    incidentId: "i-1",
    trackingMode: "1",
  });
});

it("uniqueAlertsNewestFirst conserva la primera por id y ordena de nueva a antigua", () => {
  const list = [
    alert({ id: "a", createdAt: "2026-11-01T10:00:00", status: "ORIGINAL" }),
    alert({ id: "b", createdAt: "2026-11-02T10:00:00" }),
    alert({ id: "a", createdAt: "2026-11-03T10:00:00", status: "DERIVADA" }),
  ];
  const result = uniqueAlertsNewestFirst(list);
  expect(result.map((a) => a.id)).toEqual(["b", "a"]);
  expect(result[1].status).toBe("ORIGINAL");
});

describe("mergeUpdatedAlert", () => {
  it("conserva el incidente y la fecha si el backend no los devuelve (botón Chat)", () => {
    const current = alert({ incidentId: "i-1", createdAt: "2026-11-29T10:00:00" });
    const updated = alert({ emergencyType: "SALUD", incidentId: undefined, createdAt: undefined });
    expect(mergeUpdatedAlert(current, updated)).toMatchObject({
      emergencyType: "SALUD",
      incidentId: "i-1",
      createdAt: "2026-11-29T10:00:00",
    });
  });
});
