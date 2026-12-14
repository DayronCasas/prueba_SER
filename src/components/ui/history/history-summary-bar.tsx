import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

export type HistoryStatItem = {
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  soft: string;
  value: number;
};

type HistorySummaryBarProps = {
  items: HistoryStatItem[];
};

export function HistorySummaryBar({ items }: HistorySummaryBarProps) {
  return (
    <View style={styles.root}>
      {items.map((item, index) => (
        <View key={item.label} style={styles.segmentWrap}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.segment}>
            <View style={[styles.iconWrap, { backgroundColor: item.soft }]}>
              <Ionicons color={item.color} name={item.icon} size={15} />
            </View>
            <View style={styles.copy}>
              <AppText style={[styles.value, { color: item.color }]} variant="bodyStrong">
                {item.value}
              </AppText>
              <AppText numberOfLines={1} tone="muted" variant="caption">
                {item.label}
              </AppText>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    marginBottom: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    ...Theme.elevation.sm,
  },
  segmentWrap: {
    flex: 1,
    flexDirection: "row",
  },
  segment: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: Theme.spacing.xs,
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.xs,
  },
  divider: {
    alignSelf: "stretch",
    backgroundColor: Theme.colors.border,
    marginVertical: Theme.spacing.xs,
    width: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 28,
    justifyContent: "center",
    width: 28,
  },
  copy: {
    gap: 1,
    minWidth: 0,
  },
  value: {
    fontFamily: Theme.fonts.display,
    fontVariant: ["tabular-nums"],
    lineHeight: 20,
  },
});
