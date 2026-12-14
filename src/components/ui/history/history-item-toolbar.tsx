import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

export type ToolbarAction = {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  tone: "info" | "neutral" | "danger" | "accent";
  loading?: boolean;
};

const toneStyles = {
  info: Theme.actions.info,
  neutral: Theme.actions.neutral,
  danger: Theme.actions.danger,
  accent: {
    bg: Theme.colors.accentSoft,
    border: Theme.colors.accentLight,
    fg: Theme.colors.accentText,
  },
};

export function HistoryItemToolbar({ actions }: { actions: ToolbarAction[] }) {
  if (actions.length === 0) return null;

  return (
    <View style={styles.toolbar}>
      {actions.map((action) => {
        const palette = toneStyles[action.tone];
        return (
          <Pressable
            accessibilityLabel={action.label}
            accessibilityRole="button"
            disabled={action.loading}
            key={action.key}
            onPress={action.onPress}
            style={({ pressed }) => [
              styles.toolBtn,
              {
                backgroundColor: palette.bg,
                borderColor: palette.border,
              },
              pressed && !action.loading ? styles.pressed : null,
              action.loading ? styles.disabled : null,
            ]}
          >
            {action.loading ? (
              <ActivityIndicator color={palette.fg} size={14} />
            ) : (
              <Ionicons color={palette.fg} name={action.icon} size={16} />
            )}
            <AppText numberOfLines={1} style={[styles.toolLabel, { color: palette.fg }]} variant="caption">
              {action.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    borderTopColor: Theme.colors.surfaceMuted,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: Theme.spacing.xs,
    marginTop: 2,
    paddingTop: Theme.spacing.xs,
  },
  toolBtn: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: 2,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  toolLabel: {
    fontFamily: Theme.fonts.bodySemiBold,
    fontSize: 11,
    lineHeight: 13,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.6,
  },
});
