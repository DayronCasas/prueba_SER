import AsyncStorage from "@react-native-async-storage/async-storage";

import type { LocalEvidence, PendingEvidenceItem } from "@/src/types";
import { isJsonObject, optionalNumber, optionalString } from "./contract";

/** Cola persistente de evidencias por subir; la procesa useEvidenceSync al haber red. */
const PENDING_EVIDENCE_KEY = "evidencias_pendientes";

// La versión anterior guardaba las claves en español (segunda opción de cada lectura): sus evidencias pendientes no se pierden.
function parseFiles(value: unknown): LocalEvidence[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((file: unknown) => {
    if (!isJsonObject(file)) return [];
    const uri = optionalString(file, "uri");
    const type = optionalString(file, "type") ?? optionalString(file, "tipo");
    return uri && type ? [{ uri, type }] : [];
  });
}

/** Elementos que todavía se pueden subir; descarta los dañados sin perder el resto. */
export function parsePendingEvidence(json: string | null): PendingEvidenceItem[] {
  let saved: unknown;
  try {
    saved = json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
  if (!Array.isArray(saved)) return [];

  return saved.flatMap((item: unknown) => {
    if (!isJsonObject(item)) return [];
    const alertId = optionalString(item, "alertId") ?? optionalString(item, "alertaId");
    const files = parseFiles(item.files ?? item["archivos"]);
    if (!alertId || files.length === 0) return [];
    return [{ alertId, files, attempts: optionalNumber(item, "attempts") ?? optionalNumber(item, "intentos") ?? 0 }];
  });
}

export async function loadPendingEvidence(): Promise<PendingEvidenceItem[]> {
  return parsePendingEvidence(await AsyncStorage.getItem(PENDING_EVIDENCE_KEY));
}

export async function savePendingEvidence(items: PendingEvidenceItem[]): Promise<void> {
  await AsyncStorage.setItem(PENDING_EVIDENCE_KEY, JSON.stringify(items));
}

export async function enqueuePendingEvidence(item: PendingEvidenceItem): Promise<void> {
  await savePendingEvidence([...(await loadPendingEvidence()), item]);
}
