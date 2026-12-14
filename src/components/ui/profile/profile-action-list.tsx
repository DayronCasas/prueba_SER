import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

export type ProfileActionItem = {
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  tone?: "default" | "danger";
};

type ProfileActionListProps = {
  items: ProfileActionItem[];
};

export function ProfileActionList({ items }: ProfileActionListProps) {
  return (
    <View style={styles.card}>
      {items.map((item, index) => {
        const isDanger = item.tone === "danger";
        const isLast = index === items.length - 1;

        return (
          <Pressable
            accessibilityRole="button"
            key={item.label}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.row,
              !isLast && styles.rowBorder,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.iconWrap, isDanger && styles.iconWrapDanger]}>
              <Ionicons
                color={isDanger ? Theme.colors.danger : Theme.colors.textSecondary}
                name={item.icon}
                size={18}
              />
            </View>
            <View style={styles.copy}>
              <AppText tone={isDanger ? "danger" : "default"} variant="bodyStrong">
                {item.label}
              </AppText>
              {!isDanger ? (
                <AppText numberOfLines={1} tone="muted" variant="caption">
                  {item.description}
                </AppText>
              ) : null}
            </View>
            {!isDanger ? (
              <Ionicons color={Theme.colors.placeholder} name="chevron-forward" size={18} />
            ) : null}
          </Pressable>
        );
      })}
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
    overflow: "hidden",
    ...Theme.elevation.sm,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.sm,
    minHeight: Theme.touch.minTarget + 4,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.sm,
  },
  rowBorder: {
    borderBottomColor: Theme.colors.surfaceMuted,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  iconWrapDanger: {
    backgroundColor: Theme.colors.dangerSoft,
  },
  copy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  pressed: {
    backgroundColor: Theme.colors.surfaceSoft,
  },
});
