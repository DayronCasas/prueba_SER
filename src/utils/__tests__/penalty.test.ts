import {
  buildPenaltyStateFromApi,
  parseAccountAccessError,
  shouldBlockAccess,
  shouldShowWarning,
} from "@/src/utils/penalty";
import type { PenaltyApiResponse } from "@/src/types";

const base: PenaltyApiResponse = {
  penaltyLevel: 0,
  levelLabel: "Sin castigo",
  accumulatedWarnings: 0,
  temporaryBlockEndDate: null,
  permanentlySuspended: false,
  lastPenaltyReason: null,
  blockActive: false,
  accessAllowed: true,
};

describe("estado de castigo", () => {
  it("sin castigo permite el acceso y no avisa", () => {
    const status = buildPenaltyStateFromApi(base);
    expect(shouldBlockAccess(status)).toBe(false);
    expect(shouldShowWarning(status)).toBe(false);
  });

  it("nivel 1 avisa sin bloquear", () => {
    const status = buildPenaltyStateFromApi({ ...base, penaltyLevel: 1, lastPenaltyReason: " Falsa alarma " });
    expect(shouldBlockAccess(status)).toBe(false);
    expect(shouldShowWarning(status)).toBe(true);
    expect(status.reason).toBe("Falsa alarma");
  });

  it("bloqueo temporal vigente o suspensión permanente bloquean", () => {
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString();
    expect(shouldBlockAccess(buildPenaltyStateFromApi({ ...base, penaltyLevel: 2, temporaryBlockEndDate: tomorrow }))).toBe(true);
    expect(shouldBlockAccess(buildPenaltyStateFromApi({ ...base, permanentlySuspended: true }))).toBe(true);
    expect(shouldBlockAccess(buildPenaltyStateFromApi({ ...base, penaltyLevel: 3 }))).toBe(true);
  });

  it.each([
    ["con la fecha vencida", new Date(Date.now() - 60_000).toISOString()],
    ["sin fecha (el backend ya la limpió)", null],
  ])("bloqueo temporal terminado %s: permite el acceso y no avisa", (_caso, temporaryBlockEndDate) => {
    const status = buildPenaltyStateFromApi({ ...base, penaltyLevel: 2, temporaryBlockEndDate });
    expect(shouldBlockAccess(status)).toBe(false);
    expect(shouldShowWarning(status)).toBe(false);
  });
});

describe("parseAccountAccessError", () => {
  it("reconoce el bloqueo temporal con fecha y motivo", () => {
    const block = parseAccountAccessError("Bloqueo temporal hasta 2026-12-01. Motivo: Falsa alarma");
    expect(block).toMatchObject({ kind: "temporary", endDate: "2026-12-01", reason: "Falsa alarma" });
  });

  it("reconoce la cuenta inhabilitada del backend", () => {
    expect(parseAccountAccessError("Cuenta inhabilitada")?.kind).toBe("inactive-account");
  });

  it("un 401 genérico no es un castigo (la sesión se cierra)", () => {
    expect(parseAccountAccessError("No se pudo completar la solicitud.")).toBeNull();
    expect(parseAccountAccessError("")).toBeNull();
  });
});
