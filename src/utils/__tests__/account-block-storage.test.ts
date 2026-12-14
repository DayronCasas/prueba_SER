import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AccountBlockInfo } from "@/src/types";
import { consumePendingAccountBlock, setPendingAccountBlock } from "@/src/utils/account-block-storage";

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

describe("bloqueo de cuenta guardado en el dispositivo", () => {
  const block: AccountBlockInfo = {
    kind: "temporary",
    title: "Cuenta bloqueada",
    message: "No puedes usar la aplicación.",
    reason: "Falsa alarma",
    endDate: "2026-12-01",
  };

  it("se lee una sola vez", async () => {
    await setPendingAccountBlock(block);
    expect(await consumePendingAccountBlock()).toEqual(block);
    expect(await consumePendingAccountBlock()).toBeNull();
  });

  it.each([
    ["temporal", "temporary"],
    ["permanente", "permanent"],
    ["cuenta-inactiva", "inactive-account"],
    ["acceso-revocado", "access-revoked"],
  ])("lee el bloqueo %s que guardó la versión con claves en español", async (legacyKind, kind) => {
    await AsyncStorage.setItem(
      "account_pending_block",
      `{"kind":"${legacyKind}","titulo":"Cuenta bloqueada","mensaje":"No puedes usar la aplicación.","motivo":"Falsa alarma","fechaFin":"2026-12-01"}`,
    );
    expect(await consumePendingAccountBlock()).toEqual({ ...block, kind });
  });

  it("descarta un bloqueo desconocido o dañado", async () => {
    await AsyncStorage.setItem("account_pending_block", JSON.stringify({ ...block, kind: "toString" }));
    expect(await consumePendingAccountBlock()).toBeNull();
    await AsyncStorage.setItem("account_pending_block", "{no-json");
    expect(await consumePendingAccountBlock()).toBeNull();
  });
});
