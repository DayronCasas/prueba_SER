import { extractRole } from "@/src/utils/session-role";

const jwt = (payload: unknown) =>
  `h.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.s`;

describe("rol de la sesión", () => {
  it("usa los roles de la respuesta y rechaza los que no son de la app", () => {
    expect(extractRole({ token: "t", roles: ["ciudadano"] })).toBe("CIUDADANO");
    expect(extractRole({ token: "t", roles: ["SUPER_ADMIN"] })).toBe("ADMIN");
    expect(() => extractRole({ token: "t", roles: ["ENTIDAD_ADMIN"] })).toThrow("solo para ciudadanos");
  });

  it("sin roles en la respuesta los lee del JWT (base64url)", () => {
    expect(extractRole({ token: jwt({ realm_access: { roles: ["SUPER_ADMIN"] } }) })).toBe("ADMIN");
    expect(extractRole({ token: jwt({ roles: ["SUPER_ADMIN"], name: "Ñandú ¿?>>" }) })).toBe("ADMIN");
  });

  it("un JWT con otra forma no rompe el ingreso", () => {
    expect(extractRole({ token: "no-es-un-jwt" })).toBe("CIUDADANO");
    expect(extractRole({ token: jwt("texto") })).toBe("CIUDADANO");
    expect(extractRole({ token: jwt({ realm_access: "x", roles: { a: 1 } }) })).toBe("CIUDADANO");
    expect(extractRole({ token: jwt({ roles: [1, null, "SUPER_ADMIN"] }) })).toBe("ADMIN");
  });
});
