import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AccountBlockInfo, AccountBlockKind } from "@/src/types";
import { optionalString, requireObject, requireString } from "./contract";

const PENDING_BLOCK_KEY = "account_pending_block";

const BLOCK_KINDS = new Map<unknown, AccountBlockKind>([
  ["temporary", "temporary"],
  ["permanent", "permanent"],
  ["inactive-account", "inactive-account"],
  ["access-revoked", "access-revoked"],
  // Valores que guardaba la versión anterior.
  ["temporal", "temporary"],
  ["permanente", "permanent"],
  ["cuenta-inactiva", "inactive-account"],
  ["acceso-revocado", "access-revoked"],
]);

/** Lee también las claves en español que guardaba la versión anterior. */
function parseAccountBlock(payload: unknown): AccountBlockInfo | null {
  const data = requireObject(payload, "bloqueo");
  const kind = BLOCK_KINDS.get(data.kind);
  if (!kind) return null;
  return {
    kind,
    title: optionalString(data, "title") || requireString(data, "titulo"),
    message: optionalString(data, "message") || requireString(data, "mensaje"),
    reason: optionalString(data, "reason") ?? optionalString(data, "motivo") ?? null,
    endDate: optionalString(data, "endDate") ?? optionalString(data, "fechaFin") ?? null,
  };
}

export async function setPendingAccountBlock(info: AccountBlockInfo): Promise<void> {
  await AsyncStorage.setItem(PENDING_BLOCK_KEY, JSON.stringify(info));
}

export async function consumePendingAccountBlock(): Promise<AccountBlockInfo | null> {
  const raw = await AsyncStorage.getItem(PENDING_BLOCK_KEY);
  if (!raw) return null;

  await AsyncStorage.removeItem(PENDING_BLOCK_KEY);

  try {
    return parseAccountBlock(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function clearPendingAccountBlock(): Promise<void> {
  await AsyncStorage.removeItem(PENDING_BLOCK_KEY);
}
