import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

export type CompactStatItem = {
  label: string;
  value: string | number;
  color?: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

type CompactStatsProps = {
  items: CompactStatItem[];
};

/** KPI compacto en una sola fila — historial y perfil */
export function CompactStats({ items }: CompactStatsProps) {
  return (
    <View style={styles.bar}>
      {items.map((item, index) => {
        const color = item.color ?? Theme.colors.primary;
        return (
          <View key={item.label} style={styles.cellWrap}>
            {index > 0 ? <View style={styles.divider} /> : null}
            <View style={styles.cell}>
              {item.icon ? (
                <Ionicons color={color} name={item.icon} size={14} style={styles.icon} />
              ) : null}
              <AppText style={[styles.value, { color }]} variant="titleSm">
                {item.value}
              </AppText>
              <AppText tone="muted" variant="caption">
                {item.label}
              </AppText>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: Theme.layout.sectionGap,
    overflow: "hidden",
  },
  cellWrap: {
    flex: 1,
    flexDirection: "row",
  },
  cell: {
    alignItems: "center",
    flex: 1,
    gap: 2,
    paddingVertical: Theme.spacing.sm,
  },
  divider: {
    backgroundColor: Theme.colors.border,
    marginVertical: Theme.spacing.sm,
    width: StyleSheet.hairlineWidth,
  },
  icon: { marginBottom: 2 },
  value: {
    fontFamily: Theme.fonts.display,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    lineHeight: 24,
  },
});
