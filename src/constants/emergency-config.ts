import { Theme } from "@/src/constants/theme";

/** `apiType` es el valor que usa el backend para cada tipo de emergencia. */
export const EMERGENCY_CONFIG = {
  security: {
    apiType: "SEGURIDAD",
    icon: "shield-checkmark" as const,
    badgeBg: Theme.colors.chipBlue.bg,
    badgeText: Theme.colors.chipBlue.fg,
    label: "Seguridad",
    entities: ["Comisaría", "Serenazgo"],
    color: Theme.colors.chipBlue.fg,
    bgColor: Theme.colors.chipBlue.bg,
  },
  health: {
    apiType: "SALUD",
    icon: "medkit" as const,
    badgeBg: Theme.colors.chipSage.bg,
    badgeText: Theme.colors.chipSage.fg,
    label: "Salud",
    entities: ["Centro de Salud", "Posta Médica", "Ambulancia"],
    color: Theme.colors.chipSage.fg,
    bgColor: Theme.colors.chipSage.bg,
  },
  fire: {
    apiType: "INCENDIO",
    icon: "flame" as const,
    badgeBg: Theme.colors.chipRose.bg,
    badgeText: Theme.colors.chipRose.fg,
    label: "Incendio",
    entities: ["Bomberos", "Ambulancia"],
    color: Theme.colors.chipRose.fg,
    bgColor: Theme.colors.chipRose.bg,
  },
  panic: {
    apiType: "PANICO",
    icon: "warning" as const,
    badgeBg: Theme.actions.danger.bg,
    badgeText: Theme.colors.danger,
    label: "Pánico",
    entities: ["Policía Nacional (105)", "Serenazgo (119)"],
    color: Theme.colors.danger,
    bgColor: Theme.actions.danger.bg,
  },
};

export type EmergencyKey = keyof typeof EMERGENCY_CONFIG;

export function isEmergencyKey(value: unknown): value is EmergencyKey {
  return typeof value === "string" && Object.keys(EMERGENCY_CONFIG).includes(value);
}

export const EMERGENCY_KEYS = Object.keys(EMERGENCY_CONFIG).filter(isEmergencyKey);

/** Clave del tipo que envía el backend (ej. "SEGURIDAD" es `security`). */
export function findEmergencyKey(apiType?: string): EmergencyKey | undefined {
  return EMERGENCY_KEYS.find((key) => EMERGENCY_CONFIG[key].apiType === apiType?.toUpperCase());
}
