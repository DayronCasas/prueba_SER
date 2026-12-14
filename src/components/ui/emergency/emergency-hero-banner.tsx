import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { EmergencyTypeIcon } from "@/src/components/ui/emergency/emergency-type-icon";
import { EMERGENCY_CONFIG, EmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";

type EmergencyHeroBannerProps = {
  subtitle: string;
  title: string;
  type: EmergencyKey;
  variant?: "default" | "success";
};

export function EmergencyHeroBanner({ subtitle, title, type, variant = "default" }: EmergencyHeroBannerProps) {
  const config = EMERGENCY_CONFIG[type];
  const isSuccess = variant === "success";

  return (
    <View
      style={[
        styles.root,
        isSuccess
          ? styles.successRoot
          : { backgroundColor: config.bgColor, borderColor: `${config.color}33` },
      ]}
    >
      <View style={[styles.iconWrap, isSuccess && styles.successIconWrap]}>
        {isSuccess ? (
          <Ionicons color={Theme.colors.textOnDark} name="checkmark-circle" size={30} />
        ) : (
          <EmergencyTypeIcon color={config.color} size={28} type={type} />
        )}
      </View>
      <View style={styles.copy}>
        <AppText style={isSuccess ? styles.successTitle : { color: config.color }} variant="titleSm">
          {title}
        </AppText>
        <AppText style={isSuccess ? styles.successSubtitle : undefined} tone="secondary" variant="body">
          {subtitle}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.xl,
    borderWidth: 1,
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
    padding: Theme.spacing.lg,
  },
  successRoot: {
    backgroundColor: Theme.colors.successSoft,
    borderColor: Theme.colors.success,
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderCurve: "continuous",
    borderRadius: 16,
    height: 56,
    justifyContent: "center",
    width: 56,
    ...Theme.elevation.sm,
  },
  successIconWrap: {
    backgroundColor: Theme.colors.success,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  successTitle: {
    color: Theme.colors.success,
  },
  successSubtitle: {
    lineHeight: 22,
  },
});
