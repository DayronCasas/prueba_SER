import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Theme } from "@/src/constants/theme";

/** Insets dinámicos para pantallas dentro del tab navigator (iOS + Android). */
export function useTabLayoutInsets() {
  const insets = useSafeAreaInsets();
  const bottomInset = Platform.OS === "ios" ? insets.bottom : Math.max(insets.bottom, 8);
  const tabBarHeight = Theme.layout.tabBarBaseHeight + bottomInset;
  const scrollBottomInset = tabBarHeight + Theme.spacing.xs;

  return {
    insets,
    tabBarHeight,
    scrollBottomInset,
    bottomInset,
  };
}
