import { Platform, TextStyle, ViewStyle } from "react-native";

import { ActionColors, Colors, Gradients, PanicLockedColors, ReportColors, Tones } from "./colors";

/**
 * Cañete Seguro — sistema "Civic Prime"
 * Profesional con presencia: azul institucional vivo + acento ámbar + neutros limpios.
 */
export const Theme = {
  colors: Colors,
  tones: Tones,
  panicLocked: PanicLockedColors,
  report: ReportColors,
  gradients: Gradients,
  fonts: {
    display: "Outfit_700Bold",
    displayMedium: "Outfit_600SemiBold",
    displayHeavy: "Outfit_800ExtraBold",
    body: "PlusJakartaSans_400Regular",
    bodyMedium: "PlusJakartaSans_500Medium",
    bodySemiBold: "PlusJakartaSans_600SemiBold",
    bodyBold: "PlusJakartaSans_700Bold",
    bodyExtraBold: "PlusJakartaSans_800ExtraBold",
  },
  typography: {
    display: {
      fontFamily: "Outfit_700Bold",
      fontSize: 32,
      lineHeight: 38,
      letterSpacing: -0.5,
    },
    heroDisplay: {
      fontFamily: "Outfit_700Bold",
      fontSize: 34,
      lineHeight: 40,
      letterSpacing: -0.6,
    },
    overline: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 1.4,
      textTransform: "uppercase" as const,
    },
    displaySm: {
      fontFamily: "Outfit_600SemiBold",
      fontSize: 26,
      lineHeight: 32,
      letterSpacing: -0.35,
    },
    title: {
      fontFamily: "Outfit_600SemiBold",
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.25,
    },
    titleSm: {
      fontFamily: "Outfit_600SemiBold",
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.15,
    },
    subtitle: {
      fontFamily: "PlusJakartaSans_500Medium",
      fontSize: 16,
      lineHeight: 24,
    },
    body: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 16,
      lineHeight: 24,
    },
    bodyStrong: {
      fontFamily: "PlusJakartaSans_600SemiBold",
      fontSize: 16,
      lineHeight: 24,
    },
    /** Párrafos introductorios — mayor aire y legibilidad */
    lead: {
      fontFamily: "PlusJakartaSans_400Regular",
      fontSize: 17,
      lineHeight: 26,
    },
    caption: {
      fontFamily: "PlusJakartaSans_500Medium",
      fontSize: 13,
      lineHeight: 20,
    },
    label: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 1,
      textTransform: "uppercase" as const,
    },
    button: {
      fontFamily: "PlusJakartaSans_700Bold",
      fontSize: 16,
      lineHeight: 20,
      letterSpacing: 0.2,
    },
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 20,
    xl: 28,
    full: 999,
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  layout: {
    screenGutter: 20,
    tabBarBaseHeight: 56,
    /** Referencia legacy; preferir useTabLayoutInsets().scrollBottomInset */
    scrollBottomInset: 88,
    /** Espacio entre secciones de pantalla */
    sectionGap: 28,
    /** Espacio dentro de bloques (header → contenido) */
    blockGap: 14,
    /** Altura de la franja superior decorativa (solo línea de acento) */
    civicBandHeight: 0,
    /** Ancho máximo de contenido legible en pantallas anchas */
    contentMaxWidth: 520,
  },
  touch: {
    /** Apple HIG / Material — mínimo 44–48dp */
    minTarget: 48,
    /** Separación mínima entre targets táctiles */
    targetGap: 8,
    iconSm: 20,
    iconMd: 22,
    iconLg: 26,
  },
  /** ui-ux-pro-max Accessible & Ethical — adultos mayores */
  accessibility: {
    touchComfort: 56,
    touchSpacious: 64,
    minBodySize: 16,
  },
  /** Duraciones globales — ui-ux-pro-max motion-consistency */
  motion: {
    fast: 180,
    normal: 260,
    slow: 320,
    stagger: 40,
  },
  zIndex: {
    base: 0,
    raised: 10,
    sticky: 20,
    overlay: 40,
    modal: 100,
    toast: 1000,
  },
  actions: ActionColors,
  /** Ritmo 8dp para flujos de autenticación (ui-ux-pro-max: forms & touch spacing) */
  auth: {
    fieldGap: 18,
    fieldToAction: 28,
    actionGap: 12,
    sectionGap: 32,
    cardSectionGap: 20,
    sheetOverlap: 20,
    heroPaddingBottom: 20,
  },
  elevation: {
    sm: {
      shadowColor: Colors.shadowPrimary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 2,
    },
    md: {
      shadowColor: Colors.shadow,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
      elevation: 4,
    },
    lg: {
      shadowColor: Colors.shadow,
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: 0.14,
      shadowRadius: 28,
      elevation: 8,
    },
    primaryGlow: {
      shadowColor: Colors.glowPrimary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 6,
    },
    emergencyGlow: {
      shadowColor: Colors.emergency,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.4,
      shadowRadius: 20,
      elevation: 10,
    },
  },
} as const;

export type TypographyVariant = keyof typeof Theme.typography | "heroDisplay" | "overline" | "lead";

export const Fonts = Platform.select({
  ios: {
    sans: Theme.fonts.body,
    serif: Theme.fonts.display,
    rounded: Theme.fonts.bodyMedium,
    mono: "ui-monospace",
  },
  default: {
    sans: Theme.fonts.body,
    serif: Theme.fonts.display,
    rounded: Theme.fonts.bodyMedium,
    mono: "monospace",
  },
  web: {
    sans: `${Theme.fonts.body}, system-ui, sans-serif`,
    serif: `${Theme.fonts.display}, Outfit, sans-serif`,
    rounded: `${Theme.fonts.bodyMedium}, sans-serif`,
    mono: "monospace",
  },
});

export function surfaceCardStyle(): ViewStyle {
  return {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    ...Theme.elevation.md,
  };
}

export function textOnDarkMutedStyle(): TextStyle {
  return { color: Theme.colors.textOnDarkSecondary };
}
