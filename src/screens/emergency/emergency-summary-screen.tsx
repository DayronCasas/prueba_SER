import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppButton, AppText, CivicCard, LoadErrorState, LoadingBlock } from "@/src/components/common";
import { DispatchedUnitRow } from "@/src/components/ui/emergency/dispatched-unit-row";
import { EditWindowNotice } from "@/src/components/ui/emergency/edit-window-notice";
import { EmergencyFlowShell } from "@/src/components/ui/emergency/emergency-flow-shell";
import { EmergencyHeroBanner } from "@/src/components/ui/emergency/emergency-hero-banner";
import { EmergencyInfoRow } from "@/src/components/ui/emergency/emergency-info-row";
import { IncidentTimeline } from "@/src/components/ui/emergency/incident-timeline";
import { LocationMap } from "@/src/components/ui/location-map";
import { EMERGENCY_CONFIG, isEmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";
import { useLiveIncident } from "@/src/hooks/use-live-incident";
import type { CitizenDispatchedUnit } from "@/src/types";
import { computeTimelineSteps, toUnitMarkers } from "@/src/utils/incident-tracking";

interface SummaryProps {
  onGoHome: () => void;
  onGoToChat: () => void;
}

export default function EmergencySummaryScreen({ onGoHome, onGoToChat }: SummaryProps) {
  const { type: requestedType, address, description, date, lat, lng, alertId, incidentId, trackingMode } =
    useLocalSearchParams<{
      type?: string;
      address: string;
      description: string;
      date: string;
      lat: string;
      lng: string;
      alertId: string;
      incidentId: string;
      trackingMode: string;
    }>();

  const type = isEmergencyKey(requestedType) ? requestedType : "security";
  const isTrackingView = trackingMode === "1";
  const { profile, liveIncident, refreshing, error, loadLiveIncident } = useLiveIncident(alertId, incidentId);

  const config = EMERGENCY_CONFIG[type];
  const displayDate = date || new Date().toLocaleString("es-PE");
  const latitude = parseFloat(lat) || liveIncident?.location?.lat || -13.0781;
  const longitude = parseFloat(lng) || liveIncident?.location?.lng || -76.3861;

  const dispatchedUnits: CitizenDispatchedUnit[] = useMemo(
    () => liveIncident?.assignedUnits ?? [],
    [liveIncident],
  );

  const unitMarkers = useMemo(() => toUnitMarkers(dispatchedUnits), [dispatchedUnits]);

  const timelineSteps = useMemo(
    () => computeTimelineSteps(liveIncident, displayDate),
    [liveIncident, displayDate],
  );

  const heroSubtitle = liveIncident?.assignedOperator?.fullName
    ? `Atendido por ${liveIncident.assignedOperator.fullName}${dispatchedUnits.length > 0 ? ` · ${dispatchedUnits.length} unidad(es) asignada(s)` : ""}`
    : "Tu alerta fue enviada correctamente. Las entidades están siendo notificadas.";

  const footer = (
    <View style={styles.footerRow}>
      <AppButton icon="chatbubbles" onPress={onGoToChat} style={styles.btnFlex} title="Chat" />
      <AppButton onPress={onGoHome} style={styles.btnFlex} title="Inicio" variant="secondary" />
    </View>
  );

  const details = (
    <View style={dispatchedUnits.length > 0 ? styles.detailsAfterUnits : undefined}>
      <CivicCard style={styles.sectionCard} variant="elevated">
        <View style={styles.sectionHeaderRow}>
          <AppText style={styles.sectionTitle} variant="bodyStrong">
            Seguimiento en vivo
          </AppText>
          {alertId ? (
            <Pressable accessibilityRole="button" hitSlop={12} onPress={loadLiveIncident} style={styles.refreshChip}>
              <Ionicons color={Theme.colors.primary} name="refresh" size={14} />
              <AppText style={styles.refreshChipText} variant="caption">
                {refreshing ? "..." : "Refrescar"}
              </AppText>
            </Pressable>
          ) : null}
        </View>

        {error ? <LoadErrorState error={error} onRetry={loadLiveIncident} /> : null}
        {refreshing && !liveIncident ? (
          <LoadingBlock rows={3} />
        ) : error && !liveIncident ? null : (
          <IncidentTimeline steps={timelineSteps} />
        )}
      </CivicCard>

      <CivicCard style={styles.sectionCard} variant="elevated">
        <AppText style={styles.sectionTitle} variant="bodyStrong">
          Resumen del reporte
        </AppText>
        <EmergencyInfoRow
          label="Solicitante"
          value={`${profile?.firstName || "—"} ${profile?.lastName || ""}`.trim()}
        />
        <EmergencyInfoRow label="Teléfono" value={profile?.phone || "No registrado"} />
        <EmergencyInfoRow label="Ubicación" value={address || "Ubicación registrada"} />
        <EmergencyInfoRow
          label="Descripción"
          value={description || "Sin descripción adicional."}
        />
        <EmergencyInfoRow hideDivider label="Fecha" value={displayDate} />
      </CivicCard>

      <CivicCard style={styles.sectionCard} variant="elevated">
        <AppText style={styles.sectionTitle} variant="bodyStrong">
          Ubicación del incidente
        </AppText>
        <LocationMap
          containerStyle={styles.mapContainer}
          description={typeof address === "string" ? address : undefined}
          latitude={latitude}
          longitude={longitude}
          title="Emergencia reportada"
          unitMarkers={unitMarkers}
        />
        <AppText style={styles.entitiesLabel} tone="muted" variant="caption">
          ENTIDADES ASIGNADAS
        </AppText>
        {config.entities.map((entity, index) => (
          <View key={index} style={styles.entityRow}>
            <Ionicons color={Theme.colors.success} name="checkmark-circle" size={16} />
            <AppText tone="secondary" variant="body">
              {entity}
            </AppText>
          </View>
        ))}
      </CivicCard>
    </View>
  );

  return (
    <EmergencyFlowShell
      currentStep={3}
      footer={footer}
      list={{
        data: dispatchedUnits,
        keyExtractor: (unit) => unit.resourceId,
        ListFooterComponent: details,
        renderItem: ({ item }) => <DispatchedUnitRow unit={item} />,
      }}
      showSteps={!isTrackingView}
    >
      {isTrackingView ? null : <EditWindowNotice />}

      <EmergencyHeroBanner
        subtitle={heroSubtitle}
        title={`${config.label} · ${liveIncident?.trackingCode || "En seguimiento"}`}
        type={type}
        variant="success"
      />

      {dispatchedUnits.length > 0 ? (
        <View style={styles.sectionHeaderRow}>
          <AppText style={styles.sectionTitle} variant="bodyStrong">
            Unidades en camino
          </AppText>
          <Pressable accessibilityRole="button" hitSlop={12} onPress={loadLiveIncident} style={styles.refreshChip}>
            <Ionicons color={Theme.colors.primary} name="refresh" size={14} />
            <AppText style={styles.refreshChipText} variant="caption">
              {refreshing ? "Actualizando..." : "Actualizar"}
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </EmergencyFlowShell>
  );
}

const styles = StyleSheet.create({
  detailsAfterUnits: {
    marginTop: Theme.spacing.md,
  },
  sectionCard: {
    marginBottom: Theme.spacing.md,
  },
  sectionHeaderRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Theme.spacing.xs,
  },
  sectionTitle: {
    marginBottom: Theme.spacing.xs,
  },
  refreshChip: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderRadius: Theme.radius.full,
    flexDirection: "row",
    gap: 4,
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: 10,
  },
  refreshChipText: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
  },
  mapContainer: {
    marginBottom: Theme.spacing.md,
  },
  entitiesLabel: {
    letterSpacing: 0.3,
    marginBottom: Theme.spacing.xs,
  },
  entityRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginBottom: 4,
  },
  footerRow: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  btnFlex: {
    flex: 1,
  },
});
