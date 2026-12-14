import { parsePendingEvidence } from "@/src/utils/evidence-queue";

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

describe("cola de evidencias guardada en el dispositivo", () => {
  const item = { alertId: "a-1", files: [{ uri: "file://x.jpg", type: "FOTO" }], attempts: 2 };

  it("lee lo que guarda esta versión", () => {
    expect(parsePendingEvidence(JSON.stringify([item]))).toEqual([item]);
  });

  it("lee lo que guardó la versión con claves en español, sin perder evidencias ni intentos", () => {
    const legacy = '{"alertaId":"a-1","archivos":[{"uri":"file://x.jpg","tipo":"FOTO"}],"intentos":2}';
    expect(parsePendingEvidence(`[${legacy},${JSON.stringify(item)}]`)).toEqual([item, item]);
  });

  it("descarta solo los elementos que no se pueden subir", () => {
    const good = { ...item, attempts: 0 };
    const saved = [{ files: [], attempts: 0 }, null, { ...good, files: [...good.files, { uri: 3 }] }];
    expect(parsePendingEvidence(JSON.stringify(saved))).toEqual([good]);
  });

  it("vacía o dañada es una cola vacía", () => {
    expect(parsePendingEvidence(null)).toEqual([]);
    expect(parsePendingEvidence("{no-json")).toEqual([]);
    expect(parsePendingEvidence('{"a":1}')).toEqual([]);
  });
});
