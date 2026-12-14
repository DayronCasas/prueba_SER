import { API_PATHS } from "@/src/constants/config";
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RegistrationStatusResponse,
  UpdateProfileRequest,
  UserProfileResponse,
} from "@/src/types";
import { optionalString, requireObject, requireString, stringList } from "@/src/utils/contract";
import { apiRequest, ignoreBody } from "./api-client";

const basePath = API_PATHS.auth;

function parseAuthResponse(payload: unknown): AuthResponse {
  const data = requireObject(payload, "sesión");
  return {
    token: requireString(data, "token"),
    ...(Array.isArray(data.roles) ? { roles: stringList(data.roles) } : {}),
    ...(typeof data.role === "string" ? { role: data.role } : {}),
  };
}

function parseRegistrationStatus(payload: unknown): RegistrationStatusResponse {
  const data = requireObject(payload, "estado del registro");
  return {
    status: requireString(data, "status"),
    message: optionalString(data, "message") ?? "",
    rejectionReason: optionalString(data, "rejectionReason"),
  };
}

function parseUserProfile(payload: unknown): UserProfileResponse {
  const data = requireObject(payload, "perfil");
  return {
    id: requireString(data, "id"),
    dni: optionalString(data, "dni") ?? "",
    firstName: optionalString(data, "firstName") ?? "",
    lastName: optionalString(data, "lastName") ?? "",
    phone: optionalString(data, "phone"),
    email: optionalString(data, "email"),
    profilePhotoUrl: optionalString(data, "profilePhotoUrl"),
    createdAt: optionalString(data, "createdAt"),
  };
}

export function loginRequest(body: LoginRequest): Promise<AuthResponse> {
  return apiRequest(`${basePath}/login`, parseAuthResponse, { method: "POST", body: JSON.stringify(body) });
}

/** Registro de ciudadano nuevo. */
export function registerRequest(body: RegisterRequest): Promise<void> {
  return apiRequest(`${basePath}/register`, ignoreBody, { method: "POST", body: JSON.stringify(body) });
}

export function registrationStatusRequest(body: LoginRequest): Promise<RegistrationStatusResponse> {
  return apiRequest(`${basePath}/registration/status`, parseRegistrationStatus, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/** Obtiene el perfil del usuario autenticado. */
export function profileRequest(token: string): Promise<UserProfileResponse> {
  return apiRequest(`${basePath}/profile`, parseUserProfile, { method: "GET", token });
}

/** Actualiza los datos del perfil del usuario autenticado. */
export function updateProfileRequest(body: UpdateProfileRequest, token: string): Promise<UserProfileResponse> {
  return apiRequest(`${basePath}/profile`, parseUserProfile, { method: "PUT", token, body: JSON.stringify(body) });
}

/**
 * Elimina la cuenta del usuario autenticado. `token` debe venir de un login recién hecho:
 * el backend exige que la contraseña se haya confirmado hace menos de 5 minutos.
 */
export function deleteAccountRequest(token: string): Promise<void> {
  return apiRequest(`${basePath}/profile`, ignoreBody, { method: "DELETE", token });
}
