import * as Network from "expo-network";
import { Platform } from "react-native";

/**
 * En web, `expo-network` suele devolver `isConnected: false` aunque haya internet,
 * lo que bloqueaba el envío de alertas en el VPS.
 */
export async function isDeviceOnline(): Promise<boolean> {
  if (Platform.OS === "web") {
    // En PWA/web `navigator.onLine` a veces es false con conexión real; no bloquear el envío.
    if (typeof navigator === "undefined") {
      return true;
    }
    return navigator.onLine !== false;
  }

  try {
    const state = await Network.getNetworkStateAsync();
    return state.isConnected ?? state.isInternetReachable ?? true;
  } catch {
    return true;
  }
}
