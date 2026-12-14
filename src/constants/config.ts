const envApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

/**
 * URL pública del API Gateway en producción (microservicio de alertas).
 * Llega a través de Traefik con HTTPS y el strip path `/canete-seguro`.
 */
const PROD_API_URL = "https://lab.vallegrande.edu.pe/canete-seguro";

function normalizeApiUrl(value: string) {
  return value.replace(/\/$/, "");
}

/** HTTP solo se acepta para un gateway en la red local (desarrollo / perfil preview-local). */
const LOCAL_HTTP_URL =
  /^http:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?(\/|$)/;

export function isAllowedApiUrl(url: string): boolean {
  return url.startsWith("https://") || LOCAL_HTTP_URL.test(url);
}

function resolveApiBaseUrl(): string {
  if (!envApiUrl) return PROD_API_URL;
  const url = normalizeApiUrl(envApiUrl);
  if (isAllowedApiUrl(url)) return url;
  console.warn(`[config] EXPO_PUBLIC_API_URL debe usar HTTPS (${url}); se usa ${PROD_API_URL}.`);
  return PROD_API_URL;
}

/** Base URL del API Gateway: todo (auth, alertas, incidentes, cloudinary, notifications) pasa por él. */
export const API_BASE_URL = resolveApiBaseUrl();

export const API_PATHS = {
  auth: "/api/auth",
  authPenalty: "/api/auth/penalty",
  alerts: "/api/alerts",
  incident: "/api/incidents",
  cloudinary: "/api/cloudinary",
  notifications: "/api/v1/notifications",
} as const;

/** Intervalo de sondeo del perfil (castigos / estado de cuenta) mientras la app está activa. */
export const ACCOUNT_SYNC_INTERVAL_MS = 4_000;

/** Límite por petición: sin respuesta en este tiempo se trata como sin conexión. */
export const REQUEST_TIMEOUT_MS = 20_000;

/** Límite al subir fotos, audios o videos: amplio, porque con mala señal un video tarda minutos. */
export const UPLOAD_TIMEOUT_MS = 10 * 60_000;

/** Espera antes de reconectar un stream SSE: se duplica en cada fallo, hasta el máximo. */
export const STREAM_RECONNECT_MIN_MS = 3_000;
export const STREAM_RECONNECT_MAX_MS = 30_000;
