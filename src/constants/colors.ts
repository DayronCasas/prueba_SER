// Única fuente de colores de la app: el resto usa `Theme` (theme.ts).
// brand-colors.json tiene los que también usa app.config.js, que no puede importar TypeScript.
import BrandColors from "./brand-colors.json";

/** Paleta base "Civic Prime": azul institucional, acento ámbar y neutros limpios. */
export const Colors = {
  background: "#F0F5FC",
  backgroundAlt: "#E2EBF8",
  surface: "#FFFFFF",
  surfaceSoft: "#F8FAFF",
  surfaceMuted: "#EDF2FB",
  surfaceGlass: "rgba(255,255,255,0.14)",
  surfaceGlassStrong: "rgba(255,255,255,0.24)",
  surfaceGlassFaint: "rgba(255,255,255,0.1)",
  surfaceGlassSoft: "rgba(255,255,255,0.12)",
  surfaceGlassBright: "rgba(255,255,255,0.28)",
  surfaceNeutral: "#F1F5F9",
  surfaceCool: "#F8FAFC",

  primary: "#1B4FD8",
  primaryLight: "#3B6FE8",
  primaryDark: "#0D1B3E",
  primaryPressed: "#132A52",
  primarySoft: "#DBEAFE",
  primaryMuted: "#93C5FD",

  accent: "#F5A623",
  accentLight: "#FBBC4D",
  accentDark: "#D4890F",
  accentPressed: "#B8740A",
  accentSoft: "#FEF3C7",
  accentText: "#78350F",

  authDeep: "#0D1B3E",
  authMid: "#132A52",
  authGlow: "#1B4FD8",
  authHighlight: "#4A7FD4",
  authFade: "#BFDBFE",

  inputBg: "#F4F6FA",
  inputBorder: "#E2E8F0",

  success: "#059669",
  successSoft: "#D1FAE5",
  successSurface: "#F0FDF4",
  successBorder: "#BBF7D0",
  successText: "#065F46",
  warning: "#D97706",
  warningSoft: "#FEF3C7",
  warningBorder: "#FDE68A",
  warningText: "#B45309",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  info: "#1D4ED8",
  infoSoft: "#DBEAFE",
  infoSurface: "#F0F7FF",

  emergency: "#DC2626",
  emergencyPressed: "#B91C1C",
  emergencySoft: "#FEE2E2",
  emergencyRing: "#FECACA",
  emergencyRingMid: "#FCA5A5",
  emergencyBright: "#EF4444",

  text: "#0F172A",
  textSecondary: "#334155",
  textTertiary: "#64748B",
  muted: "#64748B",
  placeholder: "#94A3B8",

  textOnDark: "#FFFFFF",
  textOnDarkSecondary: "#E2E8F0",
  textOnDarkMuted: "#CBD5E1",

  border: "#E2E8F0",
  borderStrong: "#94A3B8",
  borderOnDark: "rgba(255,255,255,0.28)",
  borderOnDarkStrong: "rgba(255,255,255,0.38)",
  pulseOnDark: "rgba(255,255,255,0.55)",
  highlightOnDark: "rgba(255,255,255,0.85)",
  borderMuted: "#CBD5E1",
  hairline: "rgba(15,23,42,0.06)",
  borderFocus: "#1B4FD8",

  shadow: "#0F172A",
  shadowDeep: "#000000",
  shadowPrimary: "#1E40AF",
  glowPrimary: "#2563EB",
  overlay: "rgba(15,23,42,0.5)",
  overlayStrong: "rgba(15, 23, 42, 0.65)",
  scrim: "rgba(15, 23, 42, 0.45)",

  successGlow: "rgba(5,150,105,0.18)",
  dangerGlow: "rgba(220,38,38,0.18)",
  infoGlow: "rgba(29,78,216,0.16)",
  warningGlow: "rgba(217,119,6,0.18)",

  slideA: "#60A5FA",
  slideB: "#34D399",
  slideC: "#FBBF24",

  chipBlue: { bg: "#DBEAFE", fg: "#1D4ED8" },
  chipSage: { bg: "#D1FAE5", fg: "#047857" },
  chipRose: { bg: "#FFE4E6", fg: "#BE123C" },
  chipSand: { bg: "#FEF3C7", fg: "#B45309" },
  chipViolet: { bg: "#EDE9FE", fg: "#6D28D9" },
} as const;

/** Pares icono/texto (`fg`) sobre fondo (`bg`) para tipos de notificación y estados de despacho. */
export const Tones = {
  blue: { fg: "#2563EB", bg: "#DBEAFE" },
  sky: { fg: "#0284C7", bg: "#E0F2FE" },
  skyDeep: { fg: "#0369A1", bg: "#E0F2FE" },
  green: { fg: "#059669", bg: "#D1FAE5" },
  emerald: { fg: "#047857", bg: "#D1FAE5" },
  amber: { fg: "#D97706", bg: "#FEF3C7" },
  lime: { fg: "#16A34A", bg: "#DCFCE7" },
  violet: { fg: "#7C3AED", bg: "#EDE9FE" },
  orange: { fg: "#C2410C", bg: "#FFEDD5" },
  slate: { fg: "#475569", bg: "#F1F5F9" },
} as const;

/** Botón de pánico bloqueado por el periodo de espera. */
export const PanicLockedColors = {
  bg: "#1E293B",
  border: "#475569",
  icon: "#94A3B8",
  text: "#CBD5E1",
} as const;

/** Reporte HTML/PDF de alertas (lo imprime el sistema, fuera de la app). */
export const ReportColors = {
  text: "#1E293B",
  accent: "#1E5BA1",
  muted: "#475569",
  subtle: "#64748B",
  stripe: "#EEF3FA",
  border: "#D6DEE9",
} as const;

export const Gradients = {
  primary: ["#1E40AF", "#2563EB", "#3B82F6"] as const,
  accent: ["#D97706", "#F59E0B", "#FBBF24"] as const,
  authImmersive: [BrandColors.navy, "#153E75", "#1D4ED8", "#2563EB"] as const,
  authHero: [BrandColors.navy, "#1E40AF", "#60A5FA", "#F0F5FC"] as const,
  authLight: [BrandColors.navy, "#1E3A8A", "#93C5FD", "#F0F5FC"] as const,
  authRegister: [BrandColors.navy, "#153E75", "#1E40AF"] as const,
  authLogin: ["#0D1B3E", "#132A52", "#1A3568", "#1B4FD8"] as const,
  emergency: ["#B91C1C", "#DC2626", "#EF4444"] as const,
  emergencyButton: ["#F87171", "#EF4444", "#DC2626"] as const,
  authRegisterChrome: ["#0F172A", "#1E40AF", "#1D4ED8"] as const,
  headerGlow: ["rgba(29,78,216,0.08)", "rgba(240,245,252,0)"] as const,
  surfaceShine: ["#FFFFFF", "#F8FAFF"] as const,
} as const;

export const ActionColors = {
  info: {
    bg: "#EFF6FF",
    border: "#BFDBFE",
    fg: "#2563EB",
  },
  danger: {
    bg: "#FEF2F2",
    border: "#FECACA",
    fg: "#DC2626",
  },
  neutral: {
    bg: "#F3F4F6",
    border: "#E5E7EB",
    fg: "#6B7280",
  },
} as const;
