import { useContext } from "react";

import { AuthContext } from "@/src/store/auth.store";

/** Sesión del ciudadano: token, rol, ingreso, registro y cierre. */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider.");
  return context;
}
