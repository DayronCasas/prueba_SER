import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { StyleSheet, View } from "react-native";

import { AppText, StatusBadge, statusToTone } from "@/src/components/common";
import { EmergencyTypeIcon } from "@/src/components/ui/emergency/emergency-type-icon";
import { HistoryItemToolbar, type ToolbarAction } from "@/src/components/ui/history/history-item-toolbar";
import { EMERGENCY_CONFIG } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";
import { useLocationLabel } from "@/src/hooks/use-location-label";
import type { CitizenAlert } from "@/src/types";
import {
  alertDescription,
  editSecondsLeft,
  parseAlertDate,
  resolveEmergencyKey,
} from "@/src/utils/alert-history";

type AlertListItemProps = {
  item: CitizenAlert;
  tick: number;
  cancellingId: string | null;
  onOpenChat: (incidentId: string, alertId?: string) => void;
  onOpenTracking?: (alert: CitizenAlert) => void;
  onEdit: (alert: CitizenAlert) => void;
  onCancel: (alert: CitizenAlert) => void;
  onOpenEvidence: (evidence: CitizenAlert["evidence"]) => void;
};

function formatWhen(raw?: string) {
  const date = parseAlertDate(raw);
  if (!date) return "Sin fecha";

  const diffMs = Date.now() - date.getTime();
  if (diffMs >= 0 && diffMs < 60_000) return "Hace un momento";
  if (diffMs >= 0 && diffMs < 3_600_000) return `Hace ${Math.floor(diffMs / 60_000)} min`;
  if (diffMs >= 0 && diffMs < 86_400_000) return `Hace ${Math.floor(diffMs / 3_600_000)} h`;

  return date.toLocaleString("es-PE", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  });
}

function formatStatus(status?: string | null) {
  // Alertas antiguas pueden venir sin estado.
  if (!status) return "Sin estado";
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export const AlertListItem = memo(function AlertListItem({
  item,
  tick,
  cancellingId,
  onOpenChat,
  onOpenTracking,
  onEdit,
  onCancel,
  onOpenEvidence,
}: AlertListItemProps) {
  void tick;

  const locationLabel = useLocationLabel(item.location);

  const typeKey = resolveEmergencyKey(item.emergencyType);
  const config = EMERGENCY_CONFIG[typeKey];
  const cancelled = item.status === "CANCELADA";
  const whenLabel = formatWhen(item.createdAt);

  const displayDescription = alertDescription(item).trim() || "Sin descripción adicional.";

  const isPanic = item.emergencyType?.toUpperCase() === "PANICO";
  const secondsRemaining = editSecondsLeft(item);
  const withinEditWindow = !cancelled && !isPanic && secondsRemaining > 0;
  const isCancelling = cancellingId === item.id;
  const mediaEvidence = (item.evidence ?? []).filter((ev) => ev.type !== "TEXTO");
  const hasMedia = mediaEvidence.length > 0;

  const editTimer = `${Math.floor(secondsRemaining / 60)}:${(secondsRemaining % 60).toString().padStart(2, "0")}`;

  const toolbarActions: ToolbarAction[] = [];

  if (hasMedia) {
    toolbarActions.push({
      key: "evidencias",
      icon: "images-outline",
      label: "Evidencias",
      onPress: () => onOpenEvidence(item.evidence),
      tone: "info",
    });
  }

  if (item.id && !cancelled && onOpenTracking) {
    toolbarActions.push({
      key: "tracking",
      icon: "locate-outline",
      label: "Seguir",
      onPress: () => onOpenTracking(item),
      tone: "info",
    });
  }

  const { incidentId } = item;
  if (incidentId) {
    toolbarActions.push({
      key: "chat",
      icon: "chatbubbles-outline",
      label: "Chat",
      onPress: () => onOpenChat(incidentId, item.id),
      tone: "info",
    });
  }

  if (withinEditWindow) {
    toolbarActions.push({
      key: "edit",
      icon: "create-outline",
      label: `Editar ${editTimer}`,
      onPress: () => onEdit(item),
      tone: "accent",
    });
  }

  // Solo se puede cancelar si está PENDIENTE — una vez ACTIVA, RESUELTA o CANCELADA no se permite
  const canCancel = item.status === "PENDIENTE";

  if (canCancel) {
    toolbarActions.push({
      key: "cancel",
      icon: "ban-outline",
      label: isCancelling ? "..." : "Cancelar",
      loading: isCancelling,
      onPress: () => onCancel(item),
      tone: "danger",
    });
  }

  return (
    <View style={[styles.card, cancelled && styles.cardMuted, { borderLeftColor: config.color }]}>
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, { backgroundColor: config.bgColor }]}>
          <EmergencyTypeIcon color={config.color} size={20} type={typeKey} />
        </View>

        <View style={styles.mainCopy}>
          <View style={styles.titleRow}>
            <AppText
              numberOfLines={1}
              style={[styles.title, cancelled ? styles.strike : undefined]}
              variant="bodyStrong"
            >
              {config.label}
            </AppText>
            <StatusBadge label={formatStatus(item.status)} tone={statusToTone(item.status)} />
          </View>

          <View style={styles.metaRow}>
            <Ionicons color={Theme.colors.textTertiary} name="time-outline" size={13} />
            <AppText tone="muted" variant="caption">
              {whenLabel}
            </AppText>
          </View>
        </View>
      </View>

      <AppText numberOfLines={2} style={styles.description} tone="secondary" variant="body">
        {displayDescription}
      </AppText>

      <View style={styles.infoRow}>
        {item.location && locationLabel ? (
          <View style={styles.infoPill}>
            <Ionicons color={Theme.colors.primary} name="location-outline" size={13} />
            <AppText numberOfLines={1} style={styles.infoPillText} tone="muted" variant="caption">
              {locationLabel}
            </AppText>
          </View>
        ) : null}
        {hasMedia ? (
          <View style={styles.infoPill}>
            <Ionicons color={Theme.colors.primary} name="attach-outline" size={13} />
            <AppText tone="muted" variant="caption">
              {mediaEvidence.length} adjunto{mediaEvidence.length === 1 ? "" : "s"}
            </AppText>
          </View>
        ) : null}
      </View>

      <HistoryItemToolbar actions={toolbarActions} />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderLeftWidth: 3,
    borderRadius: Theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Theme.spacing.xs,
    marginBottom: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.sm,
    ...Theme.elevation.sm,
  },
  cardMuted: {
    opacity: 0.76,
  },
  topRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  iconWrap: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  mainCopy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.xs,
    justifyContent: "space-between",
  },
  title: {
    flex: 1,
  },
  metaRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  strike: {
    color: Theme.colors.muted,
    textDecorationLine: "line-through",
  },
  description: {
    lineHeight: 21,
    paddingLeft: 48,
  },
  infoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Theme.spacing.xs,
    paddingLeft: 48,
  },
  infoPill: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    flexDirection: "row",
    gap: 4,
    maxWidth: "100%",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  infoPillText: {
    flexShrink: 1,
  },
});
