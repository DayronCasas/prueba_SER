import { LinearGradient } from "expo-linear-gradient";
import { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

import { Theme } from "@/src/constants/theme";

type SurfaceCardProps = {
  children: ReactNode;
  style?: ViewStyle;
  padding?: keyof typeof Theme.spacing;
  elevated?: boolean;
  shine?: boolean;
};

export function SurfaceCard({
  children,
  style,
  padding = "lg",
  elevated = true,
  shine = false,
}: SurfaceCardProps) {
  const inner = (
    <View style={[styles.inner, { padding: Theme.spacing[padding] }]}>{children}</View>
  );

  return (
    <View style={[styles.wrapper, elevated ? Theme.elevation.md : null, style]}>
      {shine ? (
        <LinearGradient
          colors={Theme.gradients.surfaceShine}
          style={styles.card}
        >
          {inner}
        </LinearGradient>
      ) : (
        <View style={styles.card}>{inner}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: Theme.radius.lg,
  },
  card: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  inner: {},
});
