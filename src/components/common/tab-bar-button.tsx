import { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { PlatformPressable } from "@react-navigation/elements";
import { Platform, StyleSheet, View } from "react-native";

import { Theme } from "@/src/constants/theme";

export function TabBarButton(props: BottomTabBarButtonProps) {
  const focused = props.accessibilityState?.selected;

  return (
    <PlatformPressable
      {...props}
      android_ripple={
        Platform.OS === "android"
          ? { borderless: false, color: Theme.colors.primarySoft }
          : undefined
      }
      pressColor={Theme.colors.primarySoft}
      style={[props.style, styles.button]}
    >
      {focused ? <View style={styles.indicator} /> : null}
      {props.children}
    </PlatformPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderCurve: "continuous",
    flex: 1,
    justifyContent: "center",
    minHeight: Theme.touch.minTarget,
    position: "relative",
  },
  indicator: {
    backgroundColor: Theme.colors.accentSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 34,
    position: "absolute",
    top: Platform.OS === "ios" ? 5 : 3,
    width: 58,
  },
});
