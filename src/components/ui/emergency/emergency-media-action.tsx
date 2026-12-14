import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type EmergencyMediaActionProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  tone?: "primary" | "danger";
  disabled?: boolean;
};

export function EmergencyMediaAction({
  icon,
  label,
  onPress,
  tone = "primary",
  disabled,
}: EmergencyMediaActionProps) {
  const isDanger = tone === "danger";

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        isDanger && styles.danger,
        disabled && styles.disabled,
        pressed && !disabled ? styles.pressed : null,
      ]}
    >
      <View style={[styles.iconWrap, isDanger && styles.iconWrapDanger]}>
        <Ionicons color={isDanger ? Theme.colors.emergency : Theme.colors.primary} name={icon} size={20} />
      </View>
      <AppText style={isDanger ? styles.dangerText : styles.label} variant="bodyStrong">
        {label}
      </AppText>
      <Ionicons color={Theme.colors.textTertiary} name="chevron-forward" size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    minHeight: Theme.accessibility.touchComfort,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  danger: {
    backgroundColor: Theme.colors.emergencySoft,
    borderColor: Theme.colors.emergencyRing,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.92,
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  iconWrapDanger: {
    backgroundColor: Theme.colors.dangerSoft,
  },
  label: {
    color: Theme.colors.primary,
    flex: 1,
  },
  dangerText: {
    color: Theme.colors.emergency,
    flex: 1,
  },
});
