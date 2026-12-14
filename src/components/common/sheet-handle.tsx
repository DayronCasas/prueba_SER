import { StyleSheet, View } from "react-native";

import { Theme } from "@/src/constants/theme";

/** Asa de sheet/modal — escape-routes + affordance */
export function SheetHandle() {
  return <View accessibilityLabel="Asa del panel" style={styles.handle} />;
}

const styles = StyleSheet.create({
  handle: {
    alignSelf: "center",
    backgroundColor: Theme.colors.borderStrong,
    borderRadius: Theme.radius.full,
    height: 4,
    marginBottom: Theme.spacing.md,
    opacity: 0.35,
    width: 40,
  },
});
