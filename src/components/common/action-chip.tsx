import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, ViewStyle } from "react-native";
import type { StyleProp } from "react-native";

import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

type ActionChipTone = "info" | "danger" | "neutral";

type ActionChipProps = {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  tone?: ActionChipTone;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const toneMap = {
  info: Theme.actions.info,
  danger: Theme.actions.danger,
  neutral: Theme.actions.neutral,
};

export function ActionChip({
  label,
  icon,
  onPress,
  tone = "info",
  loading,
  disabled,
  style,
}: ActionChipProps) {
  const palette = toneMap[tone];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ busy: !!loading, disabled: isDisabled }}
      disabled={isDisabled}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} size={14} />
      ) : icon ? (
        <Ionicons color={palette.fg} name={icon} size={14} />
      ) : null}
      <AppText style={{ color: palette.fg }} variant="caption">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.55,
  },
});
