import type { AuthResponse } from "@/src/types";
import { isJsonObject, optionalObject, stringList } from "./contract";

/**
 * Roles del JWT de Keycloak: `realm_access.roles` o, en tokens antiguos, `roles`.
 * Es una lectura para la interfaz; quien valida la firma y los permisos es el backend.
 */
function rolesFromToken(token: string): string[] {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload: unknown = JSON.parse(atob(base64));
    if (!isJsonObject(payload)) return [];
    return stringList(optionalObject(payload, "realm_access")?.roles ?? payload.roles);
  } catch {
    return [];
  }
}

/** Rol de la sesión en la app; rechaza las cuentas que solo usan el panel web. */
export function extractRole(response: AuthResponse): string {
  const responseRoles = response.roles ?? (response.role ? [response.role] : []);
  const roles = (responseRoles.length > 0 ? responseRoles : rolesFromToken(response.token)).map((role) =>
    role.toUpperCase(),
  );

  // Nombre exacto: ENTIDAD_ADMIN / MUNICIPALIDAD_ADMIN también contienen "ADMIN" y no usan la app.
  if (roles.includes("SUPER_ADMIN")) return "ADMIN";
  if (roles.includes("CIUDADANO") || responseRoles.length === 0) return "CIUDADANO";
  throw new Error("Esta aplicación es solo para ciudadanos. Usa el panel web para otros roles.");
}
