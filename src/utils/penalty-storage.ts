import AsyncStorage from "@react-native-async-storage/async-storage";

const DISMISSED_WARNING_KEY = "castigo_aviso_dismissed";

export async function getDismissedWarningKey(): Promise<string | null> {
  return AsyncStorage.getItem(DISMISSED_WARNING_KEY);
}

export async function setDismissedWarningKey(key: string): Promise<void> {
  await AsyncStorage.setItem(DISMISSED_WARNING_KEY, key);
}

export async function clearDismissedWarningKey(): Promise<void> {
  await AsyncStorage.removeItem(DISMISSED_WARNING_KEY);
}
