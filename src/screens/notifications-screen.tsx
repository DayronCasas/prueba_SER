import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useCallback } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";

import {
  AppText,
  CivicScreen,
  EmptyState,
  IconButton,
  LoadErrorState,
  LoadingBlock,
} from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import { useNotificationInbox } from "@/src/hooks/use-notification-inbox";
import type { NotificationEventDto } from "@/src/types";

function formatRelativeTime(raw?: string): string {
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  if (diffMs >= 0 && diffMs < 60_000) return "Ahora";
  if (diffMs >= 0 && diffMs < 3_600_000) return `Hace ${Math.floor(diffMs / 60_000)} min`;
  if (diffMs >= 0 && diffMs < 86_400_000) return `Hace ${Math.floor(diffMs / 3_600_000)} h`;
  return date.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getIconSpec(type: string): {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
} {
  switch (type) {
    case "INCIDENT_CHAT_MESSAGE":
      return { icon: "chatbubbles", color: Theme.tones.blue.fg, bg: Theme.tones.blue.bg };
    case "INCIDENT_TAKEN":
      return { icon: "shield-checkmark", color: Theme.tones.sky.fg, bg: Theme.tones.sky.bg };
    case "UNIT_DISPATCHED":
      return { icon: "car-sport", color: Theme.tones.green.fg, bg: Theme.tones.green.bg };
    case "UNIT_STATUS_UPDATED":
      return { icon: "navigate", color: Theme.tones.amber.fg, bg: Theme.tones.amber.bg };
    case "INCIDENT_CLOSED":
      return { icon: "checkmark-done-circle", color: Theme.tones.lime.fg, bg: Theme.tones.lime.bg };
    default:
      return { icon: "notifications", color: Theme.colors.primary, bg: Theme.colors.primarySoft };
  }
}

export function NotificationsScreen() {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationInbox();

  const handleOpenItem = useCallback(
    (item: NotificationEventDto) => {
      if (item.id && !item.read) {
        markAsRead(item.id);
      }
      if (item.type === "INCIDENT_CHAT_MESSAGE" && item.incidentId) {
        router.push({ pathname: "/chat", params: { incidentId: item.incidentId } } as Href);
        return;
      }
      router.push("/(tabs)/history" as Href);
    },
    [markAsRead],
  );

  const renderItem = useCallback(
    ({ item }: { item: NotificationEventDto }) => {
      const spec = getIconSpec(item.type);
      const { estimatedMinutes, distanceKm, unitIdentifier } = item.metadata ?? {};

      return (
        <Pressable
          accessibilityRole="button"
          onPress={() => handleOpenItem(item)}
          style={({ pressed }) => [
            styles.card,
            !item.read && styles.cardUnread,
            pressed && styles.pressed,
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: spec.bg }]}>
            <Ionicons color={spec.color} name={spec.icon} size={20} />
          </View>

          <View style={styles.cardBody}>
            <View style={styles.cardTopRow}>
              <AppText numberOfLines={1} style={styles.cardTitle} variant="bodyStrong">
                {item.title || "Notificación"}
              </AppText>
              {!item.read ? <View style={styles.unreadDot} /> : null}
            </View>

            {item.message ? (
              <AppText numberOfLines={3} style={styles.cardMessage} tone="secondary" variant="caption">
                {item.message}
              </AppText>
            ) : null}

            {estimatedMinutes !== undefined || distanceKm !== undefined ? (
              <View style={styles.etaPill}>
                <Ionicons color={Theme.tones.emerald.fg} name="time-outline" size={13} />
                <AppText style={styles.etaText} variant="caption">
                  {[
                    unitIdentifier,
                    estimatedMinutes !== undefined ? `ETA ~${estimatedMinutes} min` : null,
                    distanceKm !== undefined ? `${distanceKm.toFixed(1)} km` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </AppText>
              </View>
            ) : null}

            <View style={styles.cardFooter}>
              {item.trackingCode ? (
                <AppText style={styles.codeBadge} variant="caption">
                  {item.trackingCode}
                </AppText>
              ) : null}
              <AppText tone="muted" variant="caption">
                {formatRelativeTime(item.createdAt)}
              </AppText>
            </View>
          </View>
        </Pressable>
      );
    },
    [handleOpenItem],
  );

  return (
    <CivicScreen contentStyle={styles.screenBody} scrollable={false}>
      <View style={styles.header}>
        <IconButton
          accessibilityLabel="Volver"
          icon="arrow-back"
          onPress={() => router.back()}
        />
        <View style={styles.headerCopy}>
          <AppText variant="title">Notificaciones</AppText>
          <AppText tone="muted" variant="caption">
            {unreadCount > 0 ? `${unreadCount} sin leer` : error ? "Sin actualizar" : "Al día"}
          </AppText>
        </View>
        {unreadCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => markAllAsRead()}
            style={({ pressed }) => [styles.markAllBtn, pressed && styles.pressed]}
          >
            <AppText style={styles.markAllText} variant="caption">
              Leer todas
            </AppText>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        contentContainerStyle={styles.listContent}
        data={notifications}
        keyExtractor={(item, idx) => item.id || `noti-${idx}`}
        ListEmptyComponent={
          loading ? (
            <LoadingBlock rows={4} />
          ) : error ? null : (
            <EmptyState
              description="Aquí verás avisos cuando un operador tome tu alerta, se despache una unidad o recibas mensajes."
              icon="notifications-off-outline"
              iconBg={Theme.colors.primarySoft}
              iconColor={Theme.colors.primary}
              title="Sin notificaciones aún"
            />
          )
        }
        ListHeaderComponent={
          error ? <LoadErrorState error={error} onRetry={refreshNotifications} /> : null
        }
        onRefresh={refreshNotifications}
        refreshing={loading}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </CivicScreen>
  );
}

const styles = StyleSheet.create({
  screenBody: {
    flex: 1,
    paddingBottom: 0,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  headerCopy: {
    flex: 1,
  },
  markAllBtn: {
    backgroundColor: Theme.colors.primarySoft,
    borderRadius: Theme.radius.full,
    justifyContent: "center",
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: 12,
  },
  markAllText: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyBold,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.sm,
    padding: Theme.spacing.md,
    ...Theme.elevation.sm,
  },
  cardUnread: {
    backgroundColor: Theme.colors.infoSurface,
    borderColor: Theme.actions.info.border,
  },
  pressed: {
    opacity: 0.82,
  },
  iconWrap: {
    alignItems: "center",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  cardBody: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  cardTopRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    justifyContent: "space-between",
  },
  cardTitle: {
    flex: 1,
  },
  unreadDot: {
    backgroundColor: Theme.tones.blue.fg,
    borderRadius: 5,
    height: 8,
    width: 8,
  },
  cardMessage: {
    lineHeight: 18,
  },
  etaPill: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: Theme.tones.emerald.bg,
    borderRadius: Theme.radius.full,
    flexDirection: "row",
    gap: 4,
    marginTop: 2,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  etaText: {
    color: Theme.colors.successText,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
  },
  cardFooter: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  codeBadge: {
    backgroundColor: Theme.colors.surfaceMuted,
    borderRadius: 6,
    color: Theme.colors.textSecondary,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
});
