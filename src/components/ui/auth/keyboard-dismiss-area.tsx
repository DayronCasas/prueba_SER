import { ReactNode } from "react";
import { Keyboard, Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";

type KeyboardDismissAreaProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Tocar el área (fuera de inputs) cierra el teclado. */
export function KeyboardDismissArea({ children, style }: KeyboardDismissAreaProps) {
  return (
    <Pressable
      accessibilityRole="none"
      onPress={Keyboard.dismiss}
      style={({ pressed }) => [styles.area, style, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  area: {
    flexGrow: 0,
  },
  pressed: {
    opacity: 1,
  },
});
