import AsyncStorage from "@react-native-async-storage/async-storage";

const PANIC_COOLDOWN_PREFIX = "@canete_panic_cooldown_until_";
export const PANIC_COOLDOWN_DURATION_MS = 5 * 60 * 60 * 1000; // 5 horas exactas

function getKey(userId?: string): string {
  return `${PANIC_COOLDOWN_PREFIX}${userId || "global"}`;
}

export type PanicCooldownState = {
  isLocked: boolean;
  remainingMs: number;
  hours: number;
  minutes: number;
  formattedTime: string; // Ej: "11h 59m", "0h 45m"
};

/**
 * Guarda la fecha límite de bloqueo (ahora + 12 horas).
 */
export async function recordPanicActivation(userId?: string): Promise<number> {
  const expiresAt = Date.now() + PANIC_COOLDOWN_DURATION_MS;
  await AsyncStorage.setItem(getKey(userId), String(expiresAt));
  return expiresAt;
}

/**
 * Obtiene el estado actual del cooldown del botón de pánico.
 * Formatea el tiempo en horas y minutos sin segundos (ej. "11h 59m").
 */
export async function getPanicCooldownState(userId?: string): Promise<PanicCooldownState> {
  try {
    const raw = await AsyncStorage.getItem(getKey(userId));
    if (!raw) {
      return { isLocked: false, remainingMs: 0, hours: 0, minutes: 0, formattedTime: "" };
    }

    const expiresAt = parseInt(raw, 10);
    const now = Date.now();
    const remainingMs = expiresAt - now;

    if (isNaN(expiresAt) || remainingMs <= 0) {
      // Cooldown expirado, limpiamos
      await AsyncStorage.removeItem(getKey(userId));
      return { isLocked: false, remainingMs: 0, hours: 0, minutes: 0, formattedTime: "" };
    }

    const totalMinutes = Math.ceil(remainingMs / (60 * 1000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const formattedTime = `${hours}h ${minutes.toString().padStart(2, "0")}m`;

    return {
      isLocked: true,
      remainingMs,
      hours,
      minutes,
      formattedTime,
    };
  } catch (err) {
    console.error("Error al leer panic cooldown de AsyncStorage:", err);
    return { isLocked: false, remainingMs: 0, hours: 0, minutes: 0, formattedTime: "" };
  }
}

/**
 * Limpia el cooldown de pánico (útil para pruebas o restablecimiento).
 */
export async function clearPanicCooldown(userId?: string): Promise<void> {
  await AsyncStorage.removeItem(getKey(userId));
}
