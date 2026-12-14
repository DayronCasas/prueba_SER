import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

export type ProfileInfoItem = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string | null;
};

type ProfileInfoGridProps = {
  items: ProfileInfoItem[];
};

export function ProfileInfoGrid({ items }: ProfileInfoGridProps) {
  return (
    <View style={styles.card}>
      {items.map((item, index) => (
        <View
          key={item.label}
          style={[
            styles.cell,
            index % 2 === 0 && styles.cellLeft,
            index % 2 === 1 && styles.cellRight,
            index < items.length - 2 && styles.cellBottom,
          ]}
        >
          <View style={styles.iconWrap}>
            <Ionicons color={Theme.colors.primary} name={item.icon} size={16} />
          </View>
          <AppText tone="muted" variant="caption">
            {item.label}
          </AppText>
          <AppText numberOfLines={1} variant="bodyStrong">
            {item.value?.trim() || "No registrado"}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    flexWrap: "wrap",
    overflow: "hidden",
    ...Theme.elevation.sm,
  },
  cell: {
    gap: 4,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.sm,
    width: "50%",
  },
  cellLeft: {
    borderRightColor: Theme.colors.border,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  cellRight: {},
  cellBottom: {
    borderBottomColor: Theme.colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 28,
    justifyContent: "center",
    width: 28,
  },
});
