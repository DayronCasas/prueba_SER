import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import type { CitizenDispatchedUnit } from "@/src/types";
import { tacticalLabel } from "@/src/utils/incident-tracking";

/** Unidad despachada: estado táctico y tiempo/distancia estimados de llegada. */
export function DispatchedUnitRow({ unit }: { unit: CitizenDispatchedUnit }) {
  const spec = tacticalLabel(unit.currentStatus);
  return (
    <View style={styles.unitCard}>
      <View style={styles.unitTopRow}>
        <View style={styles.unitTitleRow}>
          <Ionicons color={Theme.colors.success} name="car-sport" size={18} />
          <AppText variant="bodyStrong">{unit.identifier || "Unidad Operativa"}</AppText>
        </View>
        <View style={[styles.tacticalBadge, { backgroundColor: spec.bg }]}>
          <AppText style={[styles.tacticalBadgeText, { color: spec.color }]} variant="caption">
            {spec.label}
          </AppText>
        </View>
      </View>

      <View style={styles.etaRow}>
        <Ionicons color={Theme.tones.emerald.fg} name="time-outline" size={15} />
        <AppText style={styles.etaHeadline} variant="bodyStrong">
          {unit.estimatedMinutes != null
            ? unit.estimatedMinutes === 0
              ? "En el lugar"
              : `Llegada aprox. en ${unit.estimatedMinutes} min`
            : "Calculando tiempo estimado"}
        </AppText>
        {unit.distanceKm != null ? (
          <AppText tone="muted" variant="caption">
            {`· ${unit.distanceKm.toFixed(1)} km`}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  unitCard: {
    backgroundColor: Theme.colors.successSurface,
    borderColor: Theme.colors.successBorder,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    gap: 6,
    marginTop: Theme.spacing.xs,
    padding: Theme.spacing.sm,
  },
  unitTopRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  unitTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  tacticalBadge: {
    borderRadius: Theme.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tacticalBadgeText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
  },
  etaRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  etaHeadline: {
    color: Theme.colors.successText,
    fontSize: 13,
  },
});
