import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { CivicCard } from "@/src/components/common/civic-card";
import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

export type MetricItem = {
  label: string;
  value: string | number;
  hint?: string;
  color?: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

type MetricStripProps = {
  items: MetricItem[];
};

export function MetricStrip({ items }: MetricStripProps) {
  return (
    <View style={styles.row}>
      {items.map((item) => {
        const color = item.color ?? Theme.colors.primary;
        return (
          <CivicCard key={item.label} padding="sm" style={styles.tile} variant="flat">
            {item.icon ? (
              <View style={[styles.icon, { backgroundColor: `${color}18` }]}>
                <Ionicons color={color} name={item.icon} size={Theme.touch.iconSm} />
              </View>
            ) : null}
            <AppText style={[styles.value, { color }]} variant="titleSm">
              {item.value}
            </AppText>
            <AppText tone="secondary" variant="caption">
              {item.label}
            </AppText>
            {item.hint ? (
              <AppText style={styles.hint} tone="muted" variant="caption">
                {item.hint}
              </AppText>
            ) : null}
          </CivicCard>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginBottom: Theme.layout.sectionGap,
  },
  tile: {
    alignItems: "center",
    flex: 1,
    gap: 4,
    justifyContent: "center",
    minHeight: 96,
  },
  icon: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 12,
    height: 32,
    justifyContent: "center",
    marginBottom: 2,
    width: 32,
  },
  value: {
    fontFamily: Theme.fonts.display,
    fontSize: 26,
    lineHeight: 30,
  },
  hint: {
    fontSize: 11,
  },
});
