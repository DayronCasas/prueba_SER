import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type EmergencyInfoRowProps = {
  label: string;
  value: ReactNode;
  alignTop?: boolean;
  hideDivider?: boolean;
};

export function EmergencyInfoRow({ label, value, alignTop = false, hideDivider = false }: EmergencyInfoRowProps) {
  return (
    <View style={[styles.row, alignTop && styles.rowTop, !hideDivider && styles.divider]}>
      <AppText style={styles.label} tone="muted" variant="caption">
        {label}
      </AppText>
      {typeof value === "string" ? (
        <AppText style={styles.value} variant="bodyStrong">
          {value}
        </AppText>
      ) : (
        value
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 4,
    paddingVertical: Theme.spacing.sm,
  },
  rowTop: {
    alignItems: "flex-start",
  },
  divider: {
    borderBottomColor: Theme.colors.surfaceMuted,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: {
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  value: {
    lineHeight: 22,
  },
});
