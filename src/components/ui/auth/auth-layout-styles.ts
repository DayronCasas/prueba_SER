import { StyleSheet, ViewStyle } from "react-native";

import { Theme } from "@/src/constants/theme";

type AuthFormSheetOptions = {
  /** false = dentro de ScrollView (teclado); true = anclada al fondo de pantalla */
  anchored?: boolean;
};

/** Hoja de formulario: bordes superiores redondeados, sin borde inferior duro. */
export function authFormSheetStyle(
  bottomInset: number,
  options: AuthFormSheetOptions = {},
): ViewStyle {
  const { anchored = true } = options;

  return {
    backgroundColor: Theme.colors.surfaceSoft,
    borderTopColor: Theme.colors.inputBorder,
    borderTopLeftRadius: Theme.radius.xl,
    borderTopRightRadius: Theme.radius.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    ...(anchored ? { flex: 1 } : null),
    marginTop: -Theme.auth.sheetOverlap,
    overflow: "hidden",
    paddingBottom: Math.max(bottomInset, Theme.spacing.sm),
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
    shadowColor: Theme.colors.shadow,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  };
}

export const authHeroStyle = StyleSheet.create({
  hero: {
    gap: Theme.spacing.sm,
    paddingBottom: Theme.auth.heroPaddingBottom + Theme.auth.sheetOverlap,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.sm,
  },
  sheetHandle: {
    alignSelf: "center",
    backgroundColor: Theme.colors.borderStrong,
    borderRadius: Theme.radius.full,
    height: 5,
    marginBottom: Theme.spacing.md,
    opacity: 0.45,
    width: 44,
  },
});
