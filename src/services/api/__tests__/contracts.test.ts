import { AlertService } from "@/src/services/api/alert.service";
import { ApiError, INVALID_RESPONSE_CODE } from "@/src/services/api/api-client";
import { loginRequest, profileRequest } from "@/src/services/api/auth.service";
import { ChatService } from "@/src/services/api/chat.service";
import { EvidenceService } from "@/src/services/api/evidence.service";
import { IncidentService } from "@/src/services/api/incident.service";
import { NotificationService } from "@/src/services/api/notification.service";
import { penaltyRequest } from "@/src/services/api/penalty.service";

const fetchMock = jest.fn();
const respond = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
const invalid = { code: INVALID_RESPONSE_CODE };

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
  jest.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => jest.restoreAllMocks());

describe("contratos de los microservicios", () => {
  it("login sin token no crea una sesión", async () => {
    respond({ roles: ["CIUDADANO"] });
    await expect(loginRequest({ dni: "1", password: "x" })).rejects.toMatchObject(invalid);

    respond({ token: "t-1", roles: ["CIUDADANO", 4] });
    await expect(loginRequest({ dni: "1", password: "x" })).resolves.toEqual({ token: "t-1", roles: ["CIUDADANO"] });
  });

  it("perfil: exige id y descarta campos fuera del contrato", async () => {
    respond({ id: "u-1", dni: "44444444", firstName: "Ana", lastName: "Paz", phone: null, secret: "x" });
    const profile = await profileRequest("t");
    expect(profile).toMatchObject({ id: "u-1", dni: "44444444", firstName: "Ana", lastName: "Paz" });
    expect(profile.phone).toBeUndefined();
    expect(profile).not.toHaveProperty("secret");

    respond({ dni: "44444444" });
    await expect(profileRequest("t")).rejects.toMatchObject(invalid);
  });

  it("alertas: abre { alert, incidentId } y tolera campos nulos", async () => {
    respond([
      { alert: { id: "a-1", evidence: null, location: null, emergencyType: "SALUD" }, incidentId: "i-1" },
      { id: "a-2", incidentId: "i-2", location: { latitude: -13, longitude: -76, address: null } },
    ]);
    const [first, second] = await AlertService.getAllAlerts("t");
    expect(first).toMatchObject({ id: "a-1", incidentId: "i-1", evidence: [], emergencyType: "SALUD" });
    expect(first.location).toBeUndefined();
    expect(second).toMatchObject({ id: "a-2", incidentId: "i-2", location: { latitude: -13, longitude: -76 } });

    respond({ message: "no es lista" });
    await expect(AlertService.getAllAlerts("t")).rejects.toMatchObject(invalid);
  });

  it("alerta creada sin detalle no se reporta como fallida", async () => {
    respond({ alert: null, incidentId: "i-1" }, 201);
    const payload = {
      reporterUserId: "u-1", emergencyType: "SALUD", location: { latitude: -13, longitude: -76 },
      evidence: [], status: "PENDIENTE", priority: "ALTA",
    };
    await expect(AlertService.createAlert(payload, "t")).resolves.toEqual({ alert: undefined, incidentId: "i-1" });
  });

  it("incidentes de una alerta: es una lista y la resolución es un objeto", async () => {
    respond([
      {
        id: "i-1",
        currentStatus: "CERRADO",
        assignedOperator: { id: "o-1", fullName: "Luis Ramos" },
        assignedUnits: [
          { resourceId: "r-1", currentStatus: "EN_RUTA", distanceKm: 1.5, originLocation: { lat: -13, lng: -76 } },
        ],
        finalResolution: { type: "ATENDIDO", additionalDescription: "Trasladado al hospital" },
      },
      { id: "i-2", assignedUnits: null, finalResolution: { type: "FALSA_ALARMA" } },
    ]);
    const incidents = await IncidentService.getByAlertId("a/1", "t");
    expect(fetchMock.mock.calls[0][0]).toContain("/api/incidents/alert/a%2F1");
    expect(incidents[0].finalResolution).toBe("Trasladado al hospital");
    expect(incidents[0].assignedUnits[0]).toMatchObject({ resourceId: "r-1", distanceKm: 1.5 });
    expect(incidents[1]).toMatchObject({ id: "i-2", assignedUnits: [], finalResolution: "FALSA_ALARMA" });
  });

  it("incidentes y firma de evidencias: también se leen dentro de data", async () => {
    respond({ timestamp: "t", data: [{ id: "i-1" }] });
    await expect(IncidentService.getByAlertId("a-1", "t")).resolves.toMatchObject([{ id: "i-1" }]);

    const signature = { signature: "s", timestamp: 1, cloudName: "demo", apiKey: "k", folder: "f" };
    respond({ timestamp: "t", data: signature });
    await expect(EvidenceService.getCloudinarySignature("t")).resolves.toEqual(signature);
    respond(signature);
    await expect(EvidenceService.getCloudinarySignature("t")).resolves.toEqual(signature);

    respond({ timestamp: "t", data: null });
    await expect(IncidentService.getByAlertId("a-1", "t")).rejects.toMatchObject(invalid);
  });

  it("incidentes: 404 es «aún no existe»; los demás errores se informan", async () => {
    respond({ message: "Not Found" }, 404);
    await expect(IncidentService.getByAlertId("a-1", "t")).resolves.toEqual([]);

    respond({ message: "Error" }, 500);
    await expect(IncidentService.getByAlertId("a-1", "t")).rejects.toBeInstanceOf(ApiError);

    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));
    await expect(IncidentService.getByAlertId("a-1", "t")).rejects.toMatchObject({ code: "NETWORK" });
  });

  it("chat: SYSTEM del backend es SISTEMA y un tipo desconocido se muestra como texto", async () => {
    respond([
      { id: "m-1", messageType: "SYSTEM", content: "Unidad en camino" },
      { id: "m-2", messageType: "LOCATION", content: "-13,-76" },
      { id: "m-3", messageType: "IMAGEN", content: "https://x/y.jpg" },
    ]);
    const history = await ChatService.getHistory("i-1", "t");
    expect(history.map((m) => m.messageType)).toEqual(["SISTEMA", "TEXTO", "IMAGEN"]);
  });

  it("notificaciones: el metadata solo conserva lo que usa la app", async () => {
    respond([
      { id: "n-1", type: "UNIT_DISPATCHED", title: "Unidad", metadata: { estimatedMinutes: 4, distanceKm: "x", other: 1 } },
    ]);
    const [item] = await NotificationService.getNotifications("t");
    expect(item.metadata?.estimatedMinutes).toBe(4);
    expect(item.metadata?.distanceKm).toBeUndefined();
    expect(item.metadata).not.toHaveProperty("otro");
  });

  it("castigo: acepta los nombres anteriores y rechaza lo que no es objeto", async () => {
    respond({ nivelCastigo: 2, bloqueoActivo: true, fechaFinBloqueoTemporal: [2026, 12, 1, 10, 0] });
    const penalty = await penaltyRequest("t");
    expect(penalty).toMatchObject({ penaltyLevel: 2, blockActive: true, accessAllowed: false });
    expect(penalty.temporaryBlockEndDate).toContain("2026-12-01");

    respond("texto");
    await expect(penaltyRequest("t")).rejects.toMatchObject(invalid);
  });

  it("Cloudinary: usa el cliente central sin token, con límite de tiempo y su mensaje de error", async () => {
    const signature = { signature: "s", timestamp: 1, cloudName: "demo", apiKey: "k", folder: "f" };
    respond({ secure_url: "https://x/y.jpg", public_id: "p-1", extra: true });
    await expect(EvidenceService.uploadToCloudinary("file://x.jpg", "FOTO", signature)).resolves.toEqual({
      secure_url: "https://x/y.jpg",
      public_id: "p-1",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.cloudinary.com/v1_1/demo/image/upload");
    expect(init.headers).toBeUndefined();
    expect(init.signal).toBeDefined();

    respond({ error: { message: "Invalid Signature" } }, 401);
    await expect(EvidenceService.uploadToCloudinary("file://x.jpg", "FOTO", signature)).rejects.toThrow("Invalid Signature");

    respond({ public_id: "p-1" });
    await expect(EvidenceService.uploadToCloudinary("file://x.jpg", "FOTO", signature)).rejects.toMatchObject(invalid);
  });
});
