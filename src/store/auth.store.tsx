import type { PropsWithChildren } from "react";
import { createContext, useCallback, useEffect, useMemo, useState } from "react";

import { loginRequest, registerRequest, setUnauthorizedHandler } from "@/src/services/api";
import type { LoginRequest, RegisterRequest } from "@/src/types";
import {
  getBiometricSavedDni,
  isBiometricsEnabled,
  performBiometricLogin,
  saveBiometricSession,
} from "@/src/utils/biometric-auth";
import { parseAccountAccessError } from "@/src/utils/penalty";
import { extractRole } from "@/src/utils/session-role";
import { deleteSecureItem, getSecureItem, setSecureItem } from "@/src/utils/storage";

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

type Session = {
  token: string;
  role: string;
};

type AuthContextValue = {
  token: string | null;
  role: string | null;
  isAuthenticated: boolean;
  /** true mientras se restaura la sesión guardada al arrancar */
  isLoading: boolean;
  login: (input: LoginRequest) => Promise<void>;
  loginWithBiometrics: () => Promise<{ success: boolean; error?: string }>;
  syncBiometricSession: (dni: string) => Promise<void>;
  register: (input: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
};

// ---------------------------------------------------------------------------
// Persistencia segura del token
// ---------------------------------------------------------------------------

const STORAGE_KEYS = {
  TOKEN: "session_token",
  ROLE:   "session_rol",
} as const;

async function saveSession(token: string, role: string) {
  // Frontend: persiste token y rol para restaurar la sesión al volver a abrir la app.
  // Esto mejora el flujo de usuario; no reemplaza la autorización del backend.
  await Promise.all([
    setSecureItem(STORAGE_KEYS.TOKEN, token),
    setSecureItem(STORAGE_KEYS.ROLE, role),
  ]);
}

async function loadPersistedSession(): Promise<Session | null> {
  const [token, role] = await Promise.all([
    getSecureItem(STORAGE_KEYS.TOKEN),
    getSecureItem(STORAGE_KEYS.ROLE),
  ]);
  if (!token || !role) return null;
  return { token, role };
}

async function clearPersistedSession() {
  // Frontend: al cerrar sesión elimina las credenciales locales del dispositivo.
  await Promise.all([
    deleteSecureItem(STORAGE_KEYS.TOKEN),
    deleteSecureItem(STORAGE_KEYS.ROLE),
  ]);
}

// ---------------------------------------------------------------------------
// Contexto
// ---------------------------------------------------------------------------

/** Se consume con `useAuth`. */
export const AuthContext = createContext<AuthContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession]   = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restaurar sesión guardada al arrancar la app
  useEffect(() => {
    let mounted = true;

    loadPersistedSession()
      .then((saved) => {
        if (mounted && saved) setSession(saved);
      })
      .catch(() => {
        // Si falla la lectura del SecureStore, arrancar sin sesión
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => { mounted = false; };
  }, []);

  // ---------------------------------------------------------------------------
  // Acciones
  // ---------------------------------------------------------------------------

  const login = useCallback(async (input: LoginRequest) => {
    const response = await loginRequest(input);
    const role = extractRole(response);
    const newSession = { token: response.token, role };
    setSession(newSession);
    await saveSession(newSession.token, newSession.role);

    // Solo actualizamos credenciales biométricas si la biometría está activa Y pertenece a este mismo DNI.
    // Si otro usuario inicia sesión manual, NO sobreescribimos la huella del dueño anterior.
    try {
      const [bioEnabled, savedDni] = await Promise.all([
        isBiometricsEnabled(),
        getBiometricSavedDni(),
      ]);
      if (bioEnabled && savedDni === input.dni) {
        await saveBiometricSession(newSession.token, newSession.role, input.dni);
      }
    } catch {
      // Si la sincronización biométrica falla, no bloquea el login principal
    }
  }, []);

  const loginWithBiometrics = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    const result = await performBiometricLogin();
    if (result.success && result.token && result.role) {
      const newSession = { token: result.token, role: result.role };
      setSession(newSession);
      await saveSession(newSession.token, newSession.role);
      return { success: true };
    }
    return { success: false, error: result.error };
  }, []);

  const syncBiometricSession = useCallback(async (dni: string) => {
    if (session?.token && session?.role) {
      await saveBiometricSession(session.token, session.role, dni);
    }
  }, [session]);

  const register = useCallback(async (input: RegisterRequest) => {
    await registerRequest(input);
  }, []);

  const logout = useCallback(async () => {
    setSession(null);
    await clearPersistedSession();
  }, []);

  // 401 con token = sesión vencida o revocada: se cierra. Los 401 con datos de castigo los muestra PenaltyProvider.
  useEffect(() => {
    setUnauthorizedHandler((error) => {
      if (parseAccountAccessError(error.message)) return;
      void logout();
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // ---------------------------------------------------------------------------
  // Valor del contexto
  // ---------------------------------------------------------------------------

  const value = useMemo<AuthContextValue>(
    () => ({
      token:           session?.token ?? null,
      role:             session?.role ?? null,
      isAuthenticated: Boolean(session?.token),
      isLoading,
      login,
      loginWithBiometrics,
      syncBiometricSession,
      register,
      logout,
    }),
    [isLoading, login, loginWithBiometrics, syncBiometricSession, logout, register, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
