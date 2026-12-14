import {
  ContractError,
  optionalNumber,
  optionalString,
  parseList,
  requireObject,
  requireString,
} from "@/src/utils/contract";

describe("lectura de datos externos", () => {
  it("exige objeto y textos obligatorios", () => {
    expect(() => requireObject([], "alerta")).toThrow(ContractError);
    expect(() => requireObject(null, "alerta")).toThrow(ContractError);
    expect(() => requireString({ id: 7 }, "id")).toThrow(ContractError);
    expect(() => requireString({ id: "" }, "id")).toThrow(ContractError);
    expect(requireString({ id: "a-1" }, "id")).toBe("a-1");
  });

  it("ignora los opcionales nulos o de otro tipo", () => {
    expect(optionalString({ phone: null }, "phone")).toBeUndefined();
    expect(optionalString({ phone: { a: 1 } }, "phone")).toBeUndefined();
    expect(optionalNumber({ km: "1.2" }, "km")).toBeUndefined();
    expect(optionalNumber({ km: Number.NaN }, "km")).toBeUndefined();
    expect(optionalNumber({ km: 0 }, "km")).toBe(0);
  });

  it("una lista debe ser lista y valida cada elemento", () => {
    const parse = (item: unknown) => requireString(requireObject(item, "elemento"), "id");
    expect(parseList([{ id: "a" }, { id: "b" }], parse, "lista")).toEqual(["a", "b"]);
    expect(() => parseList({ id: "a" }, parse, "lista")).toThrow(ContractError);
    expect(() => parseList([{ id: 1 }], parse, "lista")).toThrow(ContractError);
  });
});
