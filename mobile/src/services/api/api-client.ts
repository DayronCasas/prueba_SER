import EventSource from "react-native-sse";

import {
  API_BASE_URL,
  REQUEST_TIMEOUT_MS,
  STREAM_RECONNECT_MAX_MS,
  STREAM_RECONNECT_MIN_MS,
} from "@/src/constants/config";
import type { LoadError } from "@/src/types";
import { isJsonObject } from "@/src/utils/contract";

/** Sin respuesta del servidor: sin red, timeout o gateway caído. */
export const NETWORK_ERROR_CODE = "NETWORK";
/** El servidor respondió bien, pero los datos no cumplen el contrato. */
export const INVALID_RESPONSE_CODE = "INVALID_RESPONSE";

const NETWORK_ERROR_MESSAGE = "No se pudo conectar con el servidor. Verifica tu conexión a internet.";
const INVALID_RESPONSE_MESSAGE = "El servidor envió una respuesta inesperada. Inténtalo nuevamente.";
const REQUEST_ERROR_MESSAGE = "No se pudo completar la solicitud.";

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/** Convierte el cuerpo recibido en el tipo del contrato o lanza un error. */
export type ResponseParser<T> = (payload: unknown) => T;

/** Para respuestas cuyo cuerpo la app no usa. */
export const ignoreBody: ResponseParser<void> = () => undefined;

export function isNetworkError(error: unknown): boolean {
  return error instanceof ApiError && error.code === NETWORK_ERROR_CODE;
}

/** Error para el estado de carga de una pantalla. */
export function toLoadError(error: unknown): LoadError {
  if (isNetworkError(error)) {
    return { isOffline: true, message: "Revisa tu conexión a internet y vuelve a intentarlo." };
  }
  return { isOffline: false, message: (error instanceof Error && error.message) || REQUEST_ERROR_MESSAGE };
}

let unauthorizedHandler: ((error: ApiError) => void) | null = null;

/** AuthProvider lo registra para cerrar la sesión cuando el backend rechaza el token (401). */
export function setUnauthorizedHandler(handler: ((error: ApiError) => void) | null) {
  unauthorizedHandler = handler;
}

function notifyIfUnauthorized(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    unauthorizedHandler?.(error);
  }
}

function authHeaders(token?: string): Record<string, string> {
  // Frontend: adjunta el JWT a la solicitud; el backend verifica el token y sus permisos.
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function parseBody(text: string): unknown {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

function extractErrorMessage(payload: unknown): string | null {
  if (typeof payload === "string") return payload;
  if (!isJsonObject(payload)) return null;

  if (typeof payload.message === "string") return payload.message;
  if (typeof payload.error === "string") return payload.error;
  // Cloudinary responde { error: { message } }.
  if (isJsonObject(payload.error)) return extractErrorMessage(payload.error);

  if (Array.isArray(payload.errors)) {
    return payload.errors
      .map((item: unknown) => {
        if (typeof item === "string") return item;
        return isJsonObject(item) && "defaultMessage" in item ? String(item.defaultMessage) : null;
      })
      .filter(Boolean)
      .join("\n");
  }

  return null;
}

function toApiError(status: number, payload: unknown): ApiError {
  const code = isJsonObject(payload) && typeof payload.code === "string" ? payload.code : undefined;
  return new ApiError(extractErrorMessage(payload) ?? REQUEST_ERROR_MESSAGE, status, code);
}

/** Único punto que hace fetch: límite de tiempo (incluye leer el cuerpo), errores y contrato. */
async function send<T>(url: string, parse: ResponseParser<T>, init: RequestInit, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  let text: string;
  try {
    response = await fetch(url, { ...init, signal: controller.signal });
    text = await response.text();
  } catch {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0, NETWORK_ERROR_CODE);
  } finally {
    clearTimeout(timeoutId);
  }

  const payload = parseBody(text);
  if (!response.ok) throw toApiError(response.status, payload);

  try {
    return parse(payload);
  } catch (error) {
    // Solo el motivo (nombre del campo): nunca el cuerpo, que puede traer datos personales.
    console.warn("[api] Respuesta fuera de contrato:", error instanceof Error ? error.message : "");
    throw new ApiError(INVALID_RESPONSE_MESSAGE, response.status, INVALID_RESPONSE_CODE);
  }
}

type ApiRequestOptions = Omit<RequestInit, "headers" | "signal"> & {
  headers?: Record<string, string>;
  token?: string;
};

/** Petición al API Gateway. Con `token`, un 401 cierra la sesión. */
export async function apiRequest<T>(
  path: string,
  parse: ResponseParser<T>,
  { token, headers, ...init }: ApiRequestOptions = {},
): Promise<T> {
  try {
    return await send(
      `${API_BASE_URL}${path}`,
      parse,
      {
        ...init,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...authHeaders(token),
          ...headers,
        },
      },
      REQUEST_TIMEOUT_MS,
    );
  } catch (error) {
    if (token) notifyIfUnauthorized(error);
    throw error;
  }
}

/** Petición a un servicio de terceros (Cloudinary, mapas): nunca lleva el token de la sesión. */
export function externalRequest<T>(
  url: string,
  parse: ResponseParser<T>,
  init: RequestInit = {},
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<T> {
  return send(url, parse, init, timeoutMs);
}

/** Contenido de un archivo elegido en la web (`blob:` o `data:`). */
export async function readLocalFile(uri: string): Promise<Blob> {
  const response = await fetch(uri);
  return response.blob();
}

type EventStreamOptions<T> = {
  token: string;
  /** Nombre del evento SSE ("message" si el backend no envía uno). */
  event: string;
  parse: ResponseParser<T>;
  onEvent: (data: T) => void;
};

/**
 * Stream SSE del API Gateway con el mismo token, contrato y manejo de 401 que `apiRequest`.
 * Si se corta, reconecta con espera creciente. Devuelve la función que lo cierra.
 */
export function openEventStream<T>(
  path: string,
  { token, event, parse, onEvent }: EventStreamOptions<T>,
): () => void {
  let source: EventSource<string> | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let retryDelay = STREAM_RECONNECT_MIN_MS;

  const closeSource = () => {
    source?.removeAllEventListeners();
    source?.close();
    source = null;
  };

  const connect = () => {
    source = new EventSource<string>(`${API_BASE_URL}${path}`, {
      headers: authHeaders(token),
      lineEndingCharacter: "\n",
      // Sin límite: un chat en silencio no envía bytes y un timeout cortaría una conexión sana.
      timeout: 0,
    });

    source.addEventListener("open", () => {
      retryDelay = STREAM_RECONNECT_MIN_MS;
    });

    source.addEventListener(event, (message) => {
      if (!("data" in message) || !message.data) return;
      let data: T;
      try {
        data = parse(JSON.parse(message.data));
      } catch (error) {
        console.warn("[sse] Evento fuera de contrato:", error instanceof Error ? error.name : "");
        return;
      }
      onEvent(data);
    });

    source.addEventListener("error", (failure) => {
      closeSource();
      retryTimer = setTimeout(connect, retryDelay);
      retryDelay = Math.min(retryDelay * 2, STREAM_RECONNECT_MAX_MS);
      if (failure.type === "error") {
        notifyIfUnauthorized(toApiError(failure.xhrStatus, parseBody(failure.message)));
      }
    });
  };

  connect();

  return () => {
    clearTimeout(retryTimer);
    closeSource();
  };
}
