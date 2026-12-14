import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

/**
 * Presentación: en iOS/Android el token se guarda con Expo SecureStore.
 * En web usamos AsyncStorage (almacenamiento del navegador), que no ofrece
 * las mismas garantías que SecureStore; la API siempre debe validar el token.
 */
async function nativeStore() {
  return import("expo-secure-store");
}

export async function setSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(key, value);
    return;
  }
  const SecureStore = await nativeStore();
  await SecureStore.setItemAsync(key, value);
}

export async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    return AsyncStorage.getItem(key);
  }
  const SecureStore = await nativeStore();
  return SecureStore.getItemAsync(key);
}

export async function deleteSecureItem(key: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.removeItem(key);
    return;
  }
  const SecureStore = await nativeStore();
  await SecureStore.deleteItemAsync(key);
}
