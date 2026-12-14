import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { ActionChip, AppText, StatusBadge, type StatusTone } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

export type HomeProfileStatus = "loading" | "online" | "offline" | "error";

const STATUS_BADGE: Record<
  HomeProfileStatus,
  { label: string; tone: StatusTone; icon: keyof typeof Ionicons.glyphMap }
> = {
  loading: { label: "Conectando…", tone: "neutral", icon: "sync-outline" },
  online: { label: "En línea", tone: "success", icon: "radio-button-on" },
  offline: { label: "Sin conexión", tone: "danger", icon: "cloud-offline-outline" },
  error: { label: "Sin datos", tone: "warning", icon: "alert-circle-outline" },
};

type HomeWelcomeHeaderProps = {
  firstName: string;
  initial: string;
  unreadCount?: number;
  status?: HomeProfileStatus;
  onRetry?: () => void;
  onNotifications: () => void;
};

export function HomeWelcomeHeader({
  firstName,
  initial,
  unreadCount = 0,
  status = "online",
  onRetry,
  onNotifications,
}: HomeWelcomeHeaderProps) {
  const canRetry = (status === "offline" || status === "error") && onRetry;

  return (
    <View style={styles.root}>
      <View style={styles.avatar}>
        <AppText style={styles.avatarText} variant="bodyStrong">
          {initial}
        </AppText>
      </View>

      <View style={styles.copy}>
        <AppText variant="title">{`Hola, ${firstName}`}</AppText>
        <View style={styles.metaRow}>
          <Ionicons color={Theme.colors.textTertiary} name="location-outline" size={16} />
          <AppText tone="muted" variant="caption">
            San Vicente de Cañete
          </AppText>
          <StatusBadge {...STATUS_BADGE[status]} />
        </View>
        {canRetry ? (
          <ActionChip icon="refresh" label="Reintentar" onPress={onRetry} style={styles.retry} />
        ) : null}
      </View>

      <Pressable
        accessibilityLabel="Ver notificaciones"
        accessibilityRole="button"
        hitSlop={12}
        onPress={onNotifications}
        style={({ pressed }) => [styles.notifyBtn, pressed && styles.pressed]}
      >
        <Ionicons color={Theme.colors.textSecondary} name="notifications-outline" size={22} />
        {unreadCount > 0 ? (
          <View style={styles.badge}>
            <AppText style={styles.badgeText} variant="caption">
              {unreadCount > 9 ? "9+" : String(unreadCount)}
            </AppText>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: 18,
    height: 52,
    justifyContent: "center",
    width: 52,
  },
  avatarText: {
    color: Theme.colors.primary,
    fontSize: 20,
  },
  copy: {
    flex: 1,
    gap: 6,
  },
  retry: {
    alignSelf: "flex-start",
  },
  metaRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  notifyBtn: {
    alignItems: "center",
    height: Theme.touch.minTarget,
    justifyContent: "center",
    position: "relative",
    width: Theme.touch.minTarget,
  },
  badge: {
    alignItems: "center",
    backgroundColor: Theme.colors.danger,
    borderRadius: 9,
    height: 18,
    justifyContent: "center",
    minWidth: 18,
    paddingHorizontal: 4,
    position: "absolute",
    right: 4,
    top: 4,
  },
  badgeText: {
    color: Theme.colors.textOnDark,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 10,
    lineHeight: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});
