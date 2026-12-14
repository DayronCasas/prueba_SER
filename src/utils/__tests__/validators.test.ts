import {
  initialForm,
  validateDescription,
  validateLoginForm,
  validateStep1,
  validateStep2,
  validateStep3,
} from "@/src/utils/validators";

describe("validación del registro", () => {
  it("DNI obligatorio de 8 dígitos", () => {
    expect(validateStep1(initialForm).dni).toBe("El DNI es obligatorio.");
    expect(validateStep1({ ...initialForm, dni: "1234567" }).dni).toContain("8 dígitos");
    expect(validateStep1({ ...initialForm, dni: "12345678" })).toEqual({});
  });

  it("nombres obligatorios; teléfono y correo opcionales pero válidos", () => {
    expect(validateStep2(initialForm)).toMatchObject({ firstName: expect.any(String), lastName: expect.any(String) });
    const ok = { ...initialForm, firstName: "Ana", lastName: "Pérez" };
    expect(validateStep2(ok)).toEqual({});
    expect(validateStep2({ ...ok, phone: "12345" }).phone).toContain("9 dígitos");
    expect(validateStep2({ ...ok, email: "ana@" }).email).toBe("Ingresa un correo válido.");
  });

  it("contraseña de 6+ caracteres confirmada", () => {
    expect(validateStep3({ ...initialForm, password: "123", confirmPassword: "123" }).password).toContain("6 caracteres");
    expect(validateStep3({ ...initialForm, password: "123456", confirmPassword: "654321" }).confirmPassword).toBe("Las contraseñas no coinciden.");
    expect(validateStep3({ ...initialForm, password: "123456", confirmPassword: "123456" })).toEqual({});
  });
});

describe("validateLoginForm", () => {
  it("exige DNI de 8 dígitos y contraseña de 6+", () => {
    expect(validateLoginForm("", "")).toEqual({ dni: "El DNI es obligatorio.", password: "La contraseña es obligatoria." });
    expect(validateLoginForm("1234", "123")).toMatchObject({ dni: expect.stringContaining("8 dígitos"), password: expect.stringContaining("6 caracteres") });
    expect(validateLoginForm("12345678", "secreto")).toEqual({});
  });
});

describe("validateDescription", () => {
  it("acepta vacío y texto descriptivo", () => {
    expect(validateDescription("   ")).toBeNull();
    expect(validateDescription("Robo de celular en el mercado, frente a la puerta 2.")).toBeNull();
  });

  it.each([
    ["Hay\nheridos", "saltos de línea"],
    ["Robo  en la esquina", "espacios consecutivos"],
    ["Robo 🚨", "caracteres no permitidos"],
    ["12345", "texto descriptivo"],
    ["... --", "texto descriptivo"],
    ["qué mierda pasó", "lenguaje inapropiado"],
  ])("rechaza %j", (text, fragment) => {
    expect(validateDescription(text)).toContain(fragment);
  });
});
