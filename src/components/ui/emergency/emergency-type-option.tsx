import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { EmergencyTypeIcon } from "@/src/components/ui/emergency/emergency-type-icon";
import { EMERGENCY_CONFIG, type EmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";

type EmergencyTypeOptionProps = {
  description: string;
  selected: boolean;
  type: EmergencyKey;
  onPress: () => void;
};

export function EmergencyTypeOption({ description, selected, type, onPress }: EmergencyTypeOptionProps) {
  const config = EMERGENCY_CONFIG[type];

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        selected && { backgroundColor: config.bgColor, borderColor: config.color },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconWrap, selected && { backgroundColor: Theme.colors.surface }]}>
        <EmergencyTypeIcon color={selected ? config.color : Theme.colors.textTertiary} size={26} type={type} />
      </View>

      <View style={styles.copy}>
        <AppText style={selected ? { color: config.color } : undefined} variant="bodyStrong">
          {config.label}
        </AppText>
        <AppText tone="secondary" variant="caption">
          {description}
        </AppText>
      </View>

      <View style={[styles.radio, selected && { borderColor: config.color, backgroundColor: config.color }]}>
        {selected ? <Ionicons color={Theme.colors.textOnDark} name="checkmark" size={14} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: Theme.spacing.md,
    minHeight: Theme.accessibility.touchSpacious,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.md,
    ...Theme.elevation.sm,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceMuted,
    borderCurve: "continuous",
    borderRadius: 14,
    height: 52,
    justifyContent: "center",
    width: 52,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  radio: {
    alignItems: "center",
    borderColor: Theme.colors.borderStrong,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: 2,
    height: 24,
    justifyContent: "center",
    width: 24,
  },
});
