import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { AppText, CivicCard } from "@/src/components/common";
import { EmergencyTypeIcon } from "@/src/components/ui/emergency/emergency-type-icon";
import { EMERGENCY_CONFIG, EmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";

type EmergencyTypeStripProps = {
  readyToSend: boolean;
  type: EmergencyKey;
};

export function EmergencyTypeStrip({ type, readyToSend }: EmergencyTypeStripProps) {
  const config = EMERGENCY_CONFIG[type];

  return (
    <View style={[styles.typeStrip, { backgroundColor: config.bgColor, borderColor: `${config.color}33` }]}>
      <View style={styles.typeMain}>
        <View style={styles.typeIconWrap}>
          <EmergencyTypeIcon color={config.color} size={22} type={type} />
        </View>
        <View style={styles.typeCopy}>
          <AppText style={{ color: config.color }} variant="bodyStrong">
            {config.label}
          </AppText>
          <AppText tone="secondary" variant="caption">
            {config.entities.join(" · ")}
          </AppText>
        </View>
      </View>
      <View style={[styles.readyBadge, readyToSend ? styles.readyOk : styles.readyPending]}>
        <Ionicons
          color={readyToSend ? Theme.colors.success : Theme.colors.warning}
          name={readyToSend ? "checkmark-circle" : "time-outline"}
          size={14}
        />
        <AppText
          style={readyToSend ? styles.readyOkText : styles.readyPendingText}
          variant="caption"
        >
          {readyToSend ? "Listo" : "Esperando GPS"}
        </AppText>
      </View>
    </View>
  );
}

type EmergencyLocationCardProps = {
  address: string;
  loading: boolean;
  onRefresh: () => void;
  webHint?: string | null;
};

export function EmergencyLocationCard({
  address,
  loading,
  onRefresh,
  webHint,
}: EmergencyLocationCardProps) {
  return (
    <CivicCard padding="md" style={styles.locationCard} variant="elevated">
      <View style={styles.locationHeader}>
        <View style={styles.locationTitleRow}>
          <Ionicons color={Theme.colors.primary} name="location" size={20} />
          <AppText variant="bodyStrong">Tu ubicación</AppText>
        </View>
        <Pressable
          accessibilityLabel="Actualizar ubicación"
          accessibilityRole="button"
          disabled={loading}
          onPress={onRefresh}
          style={({ pressed }) => [styles.refreshBtn, pressed && styles.pressed]}
        >
          {loading ? (
            <ActivityIndicator color={Theme.colors.primary} size="small" />
          ) : (
            <Ionicons color={Theme.colors.primary} name="refresh" size={16} />
          )}
        </Pressable>
      </View>

      <AppText style={styles.addressText} variant="body">
        {address}
      </AppText>

      {webHint ? (
        <AppText style={styles.webHint} tone="muted" variant="caption">
          {webHint}
        </AppText>
      ) : null}
    </CivicCard>
  );
}

type EmergencyReporterCardProps = {
  loading?: boolean;
  name: string;
  phone: string;
};

export function EmergencyReporterCard({ loading, name, phone }: EmergencyReporterCardProps) {
  return (
    <CivicCard padding="md" style={styles.reporterCard} variant="flat">
      <AppText style={styles.sectionLabel} tone="muted" variant="caption">
        REPORTANTE
      </AppText>
      <View style={styles.reporterGrid}>
        <View style={styles.reporterCell}>
          <Ionicons color={Theme.colors.textTertiary} name="person-outline" size={18} />
          <View style={styles.reporterCopy}>
            <AppText tone="muted" variant="caption">
              Nombre
            </AppText>
            <AppText numberOfLines={1} variant="bodyStrong">
              {loading ? "..." : name}
            </AppText>
          </View>
        </View>
        <View style={styles.reporterDivider} />
        <View style={styles.reporterCell}>
          <Ionicons color={Theme.colors.textTertiary} name="call-outline" size={18} />
          <View style={styles.reporterCopy}>
            <AppText tone="muted" variant="caption">
              Teléfono
            </AppText>
            <AppText numberOfLines={1} variant="bodyStrong">
              {loading ? "..." : phone}
            </AppText>
          </View>
        </View>
      </View>
    </CivicCard>
  );
}

const styles = StyleSheet.create({
  typeStrip: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    justifyContent: "space-between",
    marginBottom: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  typeMain: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    minWidth: 0,
  },
  typeIconWrap: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderCurve: "continuous",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  typeCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  readyBadge: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    flexDirection: "row",
    flexShrink: 0,
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  readyOk: {
    backgroundColor: Theme.colors.successSoft,
  },
  readyPending: {
    backgroundColor: Theme.colors.warningSoft,
  },
  readyOkText: {
    color: Theme.colors.success,
    fontFamily: Theme.fonts.bodySemiBold,
  },
  readyPendingText: {
    color: Theme.colors.warning,
    fontFamily: Theme.fonts.bodySemiBold,
  },
  locationCard: {
    marginBottom: Theme.spacing.sm,
  },
  locationHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Theme.spacing.sm,
  },
  locationTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  refreshBtn: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    width: Theme.touch.minTarget,
  },
  pressed: {
    opacity: 0.88,
  },
  addressText: {
    lineHeight: 24,
  },
  webHint: {
    lineHeight: 18,
    marginTop: Theme.spacing.sm,
  },
  reporterCard: {
    marginBottom: Theme.spacing.md,
  },
  sectionLabel: {
    letterSpacing: 0.4,
    marginBottom: Theme.spacing.sm,
  },
  reporterGrid: {
    alignItems: "center",
    flexDirection: "row",
  },
  reporterCell: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: 8,
    minWidth: 0,
  },
  reporterCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  reporterDivider: {
    backgroundColor: Theme.colors.border,
    height: 36,
    marginHorizontal: Theme.spacing.sm,
    width: StyleSheet.hairlineWidth,
  },
});
