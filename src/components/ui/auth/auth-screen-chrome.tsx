import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { ReactNode } from "react";
import { StyleSheet, View, ViewStyle, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Theme } from "@/src/constants/theme";

export type AuthChromeVariant = "immersive" | "hero" | "light" | "login" | "register";

type AuthScreenChromeProps = {
  variant: AuthChromeVariant;
  children: ReactNode;
  footer?: ReactNode;
  style?: ViewStyle;
};

const GRADIENTS: Record<
  AuthChromeVariant,
  { colors: readonly [string, string, ...string[]]; locations: readonly [number, number, ...number[]] }
> = {
  immersive: {
    colors: Theme.gradients.authImmersive,
    locations: [0, 0.35, 0.7, 1],
  },
  hero: {
    colors: Theme.gradients.authHero,
    locations: [0, 0.3, 0.58, 1],
  },
  light: {
    colors: Theme.gradients.authLight,
    locations: [0, 0.14, 0.34, 1],
  },
  login: {
    colors: Theme.gradients.authLogin,
    locations: [0, 0.45, 0.75, 1],
  },
  register: {
    colors: Theme.gradients.authRegisterChrome,
    locations: [0, 0.5, 1],
  },
};

const SHEET_LAYOUT_VARIANTS: AuthChromeVariant[] = ["login", "register"];

export function AuthScreenChrome({
  variant,
  children,
  footer,
  style,
}: AuthScreenChromeProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const gradient = GRADIENTS[variant];
  const statusStyle = variant === "light" ? "dark" : "light";
  const usesSheetLayout = SHEET_LAYOUT_VARIANTS.includes(variant);
  const sheetHeaderHeight = Math.min(Math.max(windowHeight * 0.36, 240), 340);
  const rootBg = usesSheetLayout ? Theme.colors.surfaceSoft : Theme.colors.background;

  return (
    <View style={[styles.root, { backgroundColor: rootBg }, style]}>
      <StatusBar style={statusStyle} translucent backgroundColor="transparent" />

      {usesSheetLayout ? (
        <LinearGradient
          colors={gradient.colors}
          locations={gradient.locations}
          style={[styles.gradientHeader, { height: sheetHeaderHeight }]}
        />
      ) : (
        <LinearGradient
          colors={gradient.colors}
          locations={gradient.locations}
          style={StyleSheet.absoluteFill}
        />
      )}

      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top,
            paddingBottom: footer ? 0 : usesSheetLayout ? 0 : insets.bottom,
          },
        ]}
      >
        {children}
      </View>

      {footer ? (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: usesSheetLayout ? Theme.colors.surface : "transparent",
              paddingBottom: Math.max(insets.bottom, Theme.spacing.md),
            },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  gradientHeader: {
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  content: { flex: 1 },
  footer: {
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
  },
});
