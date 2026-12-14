import { API_PATHS } from "@/src/constants/config";
import type { PenaltyApiResponse } from "@/src/types";
import { isJsonObject, requireObject } from "@/src/utils/contract";
import { penaltyLevelLabel } from "@/src/utils/penalty";
import { apiRequest } from "./api-client";

/** Jackson puede enviar la fecha como texto, epoch o [año, mes, día, hora, minuto, segundo, nanos]. */
function parseDate(value: unknown): string | null {
  if (typeof value === "string") return value;

  let date: Date | null = null;
  if (typeof value === "number") {
    date = new Date(value);
  } else if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day, hour = 0, minute = 0, second = 0, nanoOrMs = 0] = value.map(Number);
    const ms = nanoOrMs > 999 ? Math.floor(nanoOrMs / 1_000_000) : nanoOrMs;
    date = new Date(year, month - 1, day, hour, minute, second, ms);
  }
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
}

function parsePenalty(payload: unknown): PenaltyApiResponse {
  const data = requireObject(isJsonObject(payload) && "body" in payload ? payload.body : payload, "castigo");
  // vg-ms-usuarios responde en inglés; los nombres en español quedan como respaldo durante la migración.
  const read = (english: string, spanish: string) => data[english] ?? data[spanish];
  const text = (english: string, spanish: string) => {
    const value = read(english, spanish);
    return typeof value === "string" ? value : null;
  };

  const penaltyLevel = Number(read("penaltyLevel", "nivelCastigo") ?? 0);
  const blockActive = Boolean(read("blockActive", "bloqueoActivo") ?? false);

  return {
    penaltyLevel,
    levelLabel: text("levelLabel", "nivelEtiqueta") ?? penaltyLevelLabel(penaltyLevel),
    accumulatedWarnings: Number(read("accumulatedWarnings", "advertenciasAcumuladas") ?? 0),
    temporaryBlockEndDate: parseDate(read("temporaryBlockEndDate", "fechaFinBloqueoTemporal")),
    permanentlySuspended: Boolean(read("permanentlySuspended", "suspendidoPermanente") ?? false),
    lastPenaltyReason: text("lastPenaltyReason", "motivoUltimoCastigo"),
    blockActive,
    accessAllowed: Boolean(read("accessAllowed", "accesoPermitido") ?? !blockActive),
  };
}

export function penaltyRequest(token: string): Promise<PenaltyApiResponse> {
  return apiRequest(API_PATHS.authPenalty, parsePenalty, { method: "GET", token });
}
