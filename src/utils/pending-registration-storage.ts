import { deleteSecureItem, getSecureItem, setSecureItem } from "@/src/utils/storage";

const DNI_KEY = "pending_registro_dni";
const PASSWORD_KEY = "pending_registro_password";

export type PendingRegistrationCredentials = {
  dni: string;
  password: string;
};

export async function savePendingRegistration(dni: string, password: string) {
  await Promise.all([
    setSecureItem(DNI_KEY, dni),
    setSecureItem(PASSWORD_KEY, password),
  ]);
}

export async function loadPendingRegistration(): Promise<PendingRegistrationCredentials | null> {
  const [dni, password] = await Promise.all([
    getSecureItem(DNI_KEY),
    getSecureItem(PASSWORD_KEY),
  ]);
  if (!dni || !password) return null;
  return { dni, password };
}

export async function clearPendingRegistration() {
  await Promise.all([
    deleteSecureItem(DNI_KEY),
    deleteSecureItem(PASSWORD_KEY),
  ]);
}
