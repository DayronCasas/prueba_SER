import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "pending";

type StatusBadgeProps = {
  label: string;
  tone?: StatusTone;
  icon?: keyof typeof Ionicons.glyphMap;
};

const toneMap: Record<
  StatusTone,
  { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  success: { bg: Theme.colors.successSoft, fg: Theme.colors.success, icon: "checkmark-circle" },
  warning: { bg: Theme.colors.warningSoft, fg: Theme.colors.warning, icon: "alert-circle" },
  danger: { bg: Theme.colors.dangerSoft, fg: Theme.colors.danger, icon: "close-circle" },
  info: { bg: Theme.colors.infoSoft, fg: Theme.colors.info, icon: "information-circle" },
  neutral: { bg: Theme.actions.neutral.bg, fg: Theme.actions.neutral.fg, icon: "remove-circle" },
  pending: { bg: Theme.colors.warningSoft, fg: Theme.colors.warning, icon: "time" },
};

/** Estado con icono + texto — color-not-only (ui-ux-pro-max) */
export function StatusBadge({ label, tone = "neutral", icon }: StatusBadgeProps) {
  const palette = toneMap[tone];
  const resolvedIcon = icon ?? palette.icon;

  return (
    <View accessibilityLabel={label} style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Ionicons color={palette.fg} name={resolvedIcon} size={12} />
      <AppText style={[styles.text, { color: palette.fg }]} variant="caption">
        {label}
      </AppText>
    </View>
  );
}

export function statusToTone(status: string): StatusTone {
  switch (status) {
    case "PENDIENTE":
      return "pending";
    case "CANCELADA":
      return "neutral";
    case "ACTIVA":
      return "info";
    case "RESUELTA":
      return "success";
    default:
      return "neutral";
  }
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    borderRadius: Theme.radius.full,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    lineHeight: 14,
  },
});
