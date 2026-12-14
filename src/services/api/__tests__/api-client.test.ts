import {
  ApiError,
  apiRequest,
  externalRequest,
  ignoreBody,
  INVALID_RESPONSE_CODE,
  isNetworkError,
  NETWORK_ERROR_CODE,
  setUnauthorizedHandler,
  toLoadError,
} from "@/src/services/api/api-client";
import { requireObject, requireString } from "@/src/utils/contract";

const parseId = (payload: unknown) => requireString(requireObject(payload, "respuesta"), "id");

const json = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

describe("apiRequest", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    setUnauthorizedHandler(null);
    jest.useRealTimers();
  });

  it("devuelve el cuerpo y envía el token", async () => {
    fetchMock.mockReturnValue(json(200, { id: "x-1", extra: true }));

    await expect(apiRequest("/api/x", parseId, { token: "t-1" })).resolves.toBe("x-1");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer t-1");
  });

  it("sin red lanza ApiError con código NETWORK", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network request failed"));

    const error = await apiRequest("/api/x", ignoreBody).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(NETWORK_ERROR_CODE);
    expect(isNetworkError(error)).toBe(true);
  });

  it("aborta la petición que no responde a tiempo", async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(new Error("aborted")));
        }),
    );

    const pending = apiRequest("/api/x", ignoreBody).catch((e: unknown) => e);
    jest.advanceTimersByTime(20_000);
    expect(isNetworkError(await pending)).toBe(true);
  });

  it("mantiene el mensaje y el código del backend", async () => {
    fetchMock.mockReturnValue(json(403, { error: "Cuenta suspendida", message: "Cuenta suspendida", code: "X" }));

    const error = (await apiRequest("/api/x", ignoreBody).catch((e: unknown) => e)) as ApiError;
    expect(error.status).toBe(403);
    expect(error.message).toBe("Cuenta suspendida");
    expect(error.code).toBe("X");
  });

  it("avisa del 401 solo si la petición llevaba token", async () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    fetchMock.mockImplementation(() => json(401, { message: "Credenciales inválidas" }));

    await expect(apiRequest("/api/auth/login", ignoreBody, { method: "POST" })).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).not.toHaveBeenCalled();

    await expect(apiRequest("/api/x", ignoreBody, { token: "vencido" })).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("una respuesta 200 que no cumple el contrato es un error, no un dato", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
    fetchMock.mockReturnValue(json(200, { id: 7 }));

    const error = await apiRequest("/api/x", parseId).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 200, code: INVALID_RESPONSE_CODE });
    expect(isNetworkError(error)).toBe(false);
    jest.restoreAllMocks();
  });

  it("si la red se corta al leer el cuerpo también es un error de red", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, text: () => Promise.reject(new TypeError("cortado")) });

    expect(isNetworkError(await apiRequest("/api/x", ignoreBody).catch((e: unknown) => e))).toBe(true);
  });

  it("las llamadas externas no llevan el token ni cierran la sesión", async () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    fetchMock.mockImplementation(() => json(401, { error: { message: "Invalid Signature" } }));

    await expect(externalRequest("https://externo.test/x", ignoreBody, { method: "POST" })).rejects.toThrow("Invalid Signature");
    expect(fetchMock.mock.calls[0][0]).toBe("https://externo.test/x");
    expect(fetchMock.mock.calls[0][1].headers).toBeUndefined();
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});

describe("toLoadError", () => {
  it("distingue sin conexión de otros errores", () => {
    expect(toLoadError(new ApiError("x", 0, NETWORK_ERROR_CODE))).toEqual({
      isOffline: true,
      message: "Revisa tu conexión a internet y vuelve a intentarlo.",
    });
    expect(toLoadError(new ApiError("Acceso denegado", 403))).toEqual({ isOffline: false, message: "Acceso denegado" });
    expect(toLoadError("raro").message).toBe("No se pudo completar la solicitud.");
  });
});
