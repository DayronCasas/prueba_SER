import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";

import { deleteSecureItem, getSecureItem, setSecureItem } from "./storage";

const BIOMETRIC_KEYS = {
  ENABLED: "biometric_enabled",
  TOKEN: "biometric_token",
  ROLE: "biometric_rol",
  DNI: "biometric_dni",
} as const;

export type BiometricCapabilities = {
  /** Indica si el dispositivo físico tiene lector biométrico (huella o rostro) */
  hasHardware: boolean;
  /** Indica si el usuario tiene al menos una huella o rostro configurado en el celular */
  isEnrolled: boolean;
  /** Tipo amigable de biometría disponible ('Huella digital', 'Face ID', 'Biometría') */
  biometricLabel: string;
};

/**
 * Inspecciona las capacidades de hardware del dispositivo móvil.
 * - hasHardwareAsync(): comprueba si el chip/sensor existe en el teléfono.
 * - isEnrolledAsync(): comprueba si el usuario registró huellas en los ajustes de Android/iOS.
 * - supportedAuthenticationTypesAsync(): identifica si es huella o reconocimiento facial.
 */
export async function getBiometricCapabilities(): Promise<BiometricCapabilities> {
  if (Platform.OS === "web") {
    return {
      hasHardware: false,
      isEnrolled: false,
      biometricLabel: "No compatible en web",
    };
  }

  try {
    const [hasHardware, isEnrolled, types] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);

    let biometricLabel = "Huella digital";
    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      biometricLabel = "Huella digital";
    } else if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      biometricLabel = Platform.OS === "ios" ? "Face ID" : "Reconocimiento facial";
    }

    return {
      hasHardware,
      isEnrolled,
      biometricLabel,
    };
  } catch {
    return {
      hasHardware: false,
      isEnrolled: false,
      biometricLabel: "Huella digital",
    };
  }
}

/**
 * Verifica si el usuario activó la opción de huella en esta aplicación.
 */
export async function isBiometricsEnabled(): Promise<boolean> {
  const value = await getSecureItem(BIOMETRIC_KEYS.ENABLED);
  return value === "true";
}

/**
 * Guarda o revoca la preferencia de biometría del usuario.
 */
export async function setBiometricsEnabled(enabled: boolean): Promise<void> {
  if (enabled) {
    await setSecureItem(BIOMETRIC_KEYS.ENABLED, "true");
  } else {
    await setSecureItem(BIOMETRIC_KEYS.ENABLED, "false");
    await clearBiometricSession();
  }
}

/**
 * Almacena en la bóveda de hardware (SecureStore) las credenciales de sesión
 * que se liberarán únicamente cuando la huella nativa sea validada con éxito.
 */
export async function saveBiometricSession(
  token: string,
  role: string,
  dni: string,
): Promise<void> {
  await Promise.all([
    setSecureItem(BIOMETRIC_KEYS.TOKEN, token),
    setSecureItem(BIOMETRIC_KEYS.ROLE, role),
    setSecureItem(BIOMETRIC_KEYS.DNI, dni),
  ]);
}

/**
 * Obtiene el DNI registrado para inicio rápido biométrico.
 */
export async function getBiometricSavedDni(): Promise<string | null> {
  return getSecureItem(BIOMETRIC_KEYS.DNI);
}

/**
 * Comprueba si hay una sesión guardada lista para desbloquearse con huella.
 */
export async function hasSavedBiometricSession(): Promise<boolean> {
  const [token, enabled] = await Promise.all([
    getSecureItem(BIOMETRIC_KEYS.TOKEN),
    getSecureItem(BIOMETRIC_KEYS.ENABLED),
  ]);
  return Boolean(token && enabled === "true");
}

/**
 * Limpia los tokens biométricos guardados.
 */
export async function clearBiometricSession(): Promise<void> {
  await Promise.all([
    deleteSecureItem(BIOMETRIC_KEYS.TOKEN),
    deleteSecureItem(BIOMETRIC_KEYS.ROLE),
    deleteSecureItem(BIOMETRIC_KEYS.DNI),
  ]);
}

/**
 * Verifica el estado de vinculación entre el DNI del usuario actual
 * y la cuenta que actualmente tiene la huella activa en este teléfono.
 */
export async function getBiometricAccountStatus(currentDni?: string): Promise<{
  isEnabled: boolean;
  linkedDni: string | null;
  isLinkedToCurrent: boolean;
  isAnotherAccountLinked: boolean;
}> {
  const [isEnabled, linkedDni] = await Promise.all([
    isBiometricsEnabled(),
    getBiometricSavedDni(),
  ]);

  const hasLinked = Boolean(isEnabled && linkedDni);
  const isLinkedToCurrent = Boolean(hasLinked && currentDni && linkedDni === currentDni);
  const isAnotherAccountLinked = Boolean(hasLinked && currentDni && linkedDni !== currentDni);

  return {
    isEnabled,
    linkedDni,
    isLinkedToCurrent,
    isAnotherAccountLinked,
  };
}

/**
 * Despliega el modal nativo oficial de Android / iOS solicitando la huella.
 * No devuelve la huella dactilar, solo un resultado seguro 'success: true/false'.
 */
export async function authenticateWithBiometrics(options?: {
  promptMessage?: string;
  cancelLabel?: string;
  fallbackLabel?: string;
}): Promise<{ success: boolean; error?: string }> {
  if (Platform.OS === "web") {
    return { success: false, error: "La autenticación biométrica no está disponible en la web." };
  }

  try {
    const capabilities = await getBiometricCapabilities();
    if (!capabilities.hasHardware) {
      return { success: false, error: "Tu teléfono no cuenta con sensor biométrico." };
    }
    if (!capabilities.isEnrolled) {
      return {
        success: false,
        error: "No tienes ninguna huella registrada en los ajustes de seguridad de tu celular.",
      };
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: options?.promptMessage ?? "Confirma tu huella digital para ingresar",
      cancelLabel: options?.cancelLabel ?? "Usar contraseña",
      fallbackLabel: options?.fallbackLabel ?? "Ingresar con contraseña",
      disableDeviceFallback: false,
    });

    if (result.success) {
      return { success: true };
    }

    if (result.error === "user_cancel" || result.error === "app_cancel") {
      return { success: false, error: "Autenticación cancelada." };
    }

    return { success: false, error: "No se pudo reconocer la huella digital." };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error durante la autenticación biométrica.";
    return { success: false, error: msg };
  }
}

/**
 * Flujo completo estilo Yape:
 * 1. Valida que haya sesión biométrica guardada y habilitada.
 * 2. Muestra el diálogo nativo de huella del teléfono.
 * 3. Si la huella es correcta, recupera el token y el rol de SecureStore.
 */
export async function performBiometricLogin(): Promise<{
  success: boolean;
  token?: string;
  role?: string;
  dni?: string;
  error?: string;
}> {
  const hasSession = await hasSavedBiometricSession();
  if (!hasSession) {
    return {
      success: false,
      error: "No hay una sesión biométrica activa en este dispositivo. Ingresa con DNI y contraseña.",
    };
  }

  const dni = await getBiometricSavedDni();
  const prompt = dni
    ? `Ingresar como DNI ${dni}`
    : "Confirma tu huella digital para ingresar";

  const authResult = await authenticateWithBiometrics({
    promptMessage: prompt,
    cancelLabel: "Ingresar con contraseña",
  });

  if (!authResult.success) {
    return { success: false, error: authResult.error };
  }

  const [token, role] = await Promise.all([
    getSecureItem(BIOMETRIC_KEYS.TOKEN),
    getSecureItem(BIOMETRIC_KEYS.ROLE),
  ]);

  if (!token || !role) {
    return {
      success: false,
      error: "La sesión guardada ha expirado. Por favor ingresa tu contraseña.",
    };
  }

  return {
    success: true,
    token,
    role,
    dni: dni ?? undefined,
  };
}
