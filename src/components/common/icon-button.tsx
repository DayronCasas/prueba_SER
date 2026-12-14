import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, ViewStyle } from "react-native";
import type { StyleProp } from "react-native";

import { Theme } from "@/src/constants/theme";

type IconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  variant?: "surface" | "ghost";
};

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  size = 21,
  color = Theme.colors.text,
  style,
  variant = "surface",
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === "surface" ? styles.surface : styles.ghost,
        pressed ? styles.pressed : null,
        style,
      ]}
    >
      <Ionicons color={color} name={icon} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 22,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    minWidth: Theme.touch.minTarget,
    width: Theme.touch.minTarget,
  },
  surface: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderWidth: 1,
    ...Theme.elevation.sm,
  },
  ghost: {
    backgroundColor: "transparent",
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.96 }],
  },
});
