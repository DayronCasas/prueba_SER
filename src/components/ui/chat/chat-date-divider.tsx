import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type ChatDateDividerProps = {
  label: string;
};

export function ChatDateDivider({ label }: ChatDateDividerProps) {
  return (
    <View style={styles.root}>
      <View style={styles.line} />
      <View style={styles.pill}>
        <AppText tone="muted" variant="caption">
          {label}
        </AppText>
      </View>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginVertical: Theme.spacing.xs,
  },
  line: {
    backgroundColor: Theme.colors.border,
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  pill: {
    backgroundColor: Theme.colors.surfaceSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});
