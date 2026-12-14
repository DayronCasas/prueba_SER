import { router } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, StyleSheet, TouchableOpacity, View } from "react-native";

import {
  AppText,
  CivicScreen,
  EmptyState,
  IconButton,
  LoadErrorState,
  LoadingBlock,
} from "@/src/components/common";
import { AlertListItem } from "@/src/components/ui/history/alert-list-item";
import { HistoryEditSheet } from "@/src/components/ui/history/history-edit-sheet";
import { HistoryEvidenceSheet } from "@/src/components/ui/history/history-evidence-sheet";
import { HistoryFilterBar, StatusFilter, TypeFilter } from "@/src/components/ui/history/history-filter-bar";
import { HistorySummaryBar } from "@/src/components/ui/history/history-summary-bar";
import { EMERGENCY_CONFIG, findEmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";
import { useAlertHistory } from "@/src/hooks/use-alert-history";
import { useTabLayoutInsets } from "@/src/hooks/use-tab-layout-insets";
import type { CitizenAlert } from "@/src/types";
import { trackingParams } from "@/src/utils/alert-history";

export function HistoryScreen() {
  const { scrollBottomInset } = useTabLayoutInsets();
  const {
    alerts,
    loading,
    error,
    loadHistory,
    tick,
    cancelling,
    confirmCancel,
    exporting,
    exportReport,
    evidence,
    edit,
  } = useAlertHistory();

  // --- Filtros ---
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("TODOS");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("TODOS");

  const handleOpenChat = useCallback((incidentId: string, alertId?: string) => {
    router.push({ pathname: "/chat", params: { incidentId, alertId } });
  }, []);

  const handleOpenTracking = useCallback((alert: CitizenAlert) => {
    router.push({ pathname: "/summary", params: trackingParams(alert) });
  }, []);

  const renderAlertItem = useCallback(
    ({ item }: { item: CitizenAlert }) => (
      <AlertListItem
        cancellingId={cancelling}
        item={item}
        onCancel={confirmCancel}
        onEdit={edit.open}
        onOpenChat={handleOpenChat}
        onOpenEvidence={evidence.open}
        onOpenTracking={handleOpenTracking}
        tick={tick}
      />
    ),
    [cancelling, confirmCancel, edit.open, handleOpenChat, evidence.open, handleOpenTracking, tick]
  );

  const stats = {
    total: alerts.length,
    active: alerts.filter((a) => a.status === "ACTIVA" || a.status === "PENDIENTE").length,
    resolved: alerts.filter((a) => a.status === "RESUELTA").length,
  };

  // Alertas filtradas según los chips seleccionados
  const filteredAlerts = alerts.filter((a) => {
    const matchesStatus =
      statusFilter === "TODOS" || a.status === statusFilter;
    const matchesType =
      typeFilter === "TODOS" ||
      findEmergencyKey(a.emergencyType) === typeFilter;
    return matchesStatus && matchesType;
  });

  const exportDisabled = exporting || loading || !!error || filteredAlerts.length === 0;
  const reportFilters = `Estado: ${statusFilter}; tipo: ${typeFilter === "TODOS" ? typeFilter : EMERGENCY_CONFIG[typeFilter].label}`;

  const summaryItems = [
    {
      label: "Total",
      value: stats.total,
      color: Theme.colors.textSecondary,
      soft: Theme.colors.surfaceMuted,
      icon: "layers-outline" as const,
    },
    {
      label: "Activas",
      value: stats.active,
      color: Theme.colors.primary,
      soft: Theme.colors.primarySoft,
      icon: "pulse-outline" as const,
    },
    {
      label: "Atendidas",
      value: stats.resolved,
      color: Theme.colors.success,
      soft: Theme.colors.successSoft,
      icon: "checkmark-done-outline" as const,
    },
  ];

  const listHeader = (
    <View style={styles.listHeaderWrap}>
      {alerts.length > 0 ? <HistorySummaryBar items={summaryItems} /> : null}
      <HistoryFilterBar
        activeStatus={statusFilter}
        activeType={typeFilter}
        onStatusChange={setStatusFilter}
        onTypeChange={setTypeFilter}
      />
    </View>
  );

  return (
    <CivicScreen contentStyle={styles.screenBody} scrollable={false}>
      <View style={styles.pageHeader}>
        <View style={styles.headerCopy}>
          <AppText style={styles.overline} variant="overline">
            Seguimiento
          </AppText>
          <View style={styles.titleRow}>
            <AppText variant="title">Mi historial</AppText>
            {!loading && !error && alerts.length > 0 ? (
              <View style={styles.countPill}>
                <AppText style={styles.countText} variant="caption">
                  {stats.total}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            accessibilityLabel="Exportar historial en CSV"
            accessibilityRole="button"
            disabled={exportDisabled}
            onPress={() => exportReport("CSV", filteredAlerts, reportFilters)}
            style={[styles.reportBtn, exportDisabled && styles.reportBtnDisabled]}
          >
            <AppText style={styles.reportBtnText}>CSV</AppText>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityLabel="Exportar historial en PDF"
            accessibilityRole="button"
            disabled={exportDisabled}
            onPress={() => exportReport("PDF", filteredAlerts, reportFilters)}
            style={[styles.reportBtn, styles.reportBtnPdf, exportDisabled && styles.reportBtnDisabled]}
          >
            <AppText style={styles.reportBtnText}>PDF</AppText>
          </TouchableOpacity>
          <IconButton accessibilityLabel="Actualizar historial" icon="refresh" onPress={loadHistory} />
        </View>
      </View>

      {loading ? (
        <LoadingBlock rows={4} style={styles.loadingBlock} />
      ) : error ? (
        <View style={styles.centered}>
          <LoadErrorState error={error} onRetry={loadHistory} />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={[styles.listContent, { paddingBottom: scrollBottomInset }]}
          data={filteredAlerts}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          ListEmptyComponent={
            <EmptyState
              description={
                alerts.length > 0
                  ? "No hay alertas que coincidan con los filtros seleccionados."
                  : "Cuando reportes una emergencia, aparecerá aquí con su estado y acciones."
              }
              icon={alerts.length > 0 ? "filter-outline" : "time-outline"}
              iconBg={Theme.colors.primarySoft}
              iconColor={Theme.colors.primary}
              title={alerts.length > 0 ? "Sin resultados" : "Sin reportes aún"}
            />
          }
          ListHeaderComponent={listHeader}
          onRefresh={loadHistory}
          refreshing={loading}
          renderItem={renderAlertItem}
          showsVerticalScrollIndicator={false}
          style={styles.list}
        />
      )}

      <HistoryEditSheet
        refreshingLocation={edit.refreshingLocation}
        description={edit.description}
        descriptionError={edit.descriptionError}
        address={edit.address}
        saving={edit.saving}
        onChangeDescription={edit.changeDescription}
        onClose={edit.close}
        onRefreshLocation={edit.refreshLocation}
        onSave={edit.save}
        onSelectType={edit.changeType}
        type={edit.type}
        visible={edit.visible}
      />

      <HistoryEvidenceSheet
        evidence={evidence.items}
        onClose={evidence.close}
        visible={evidence.visible}
      />
    </CivicScreen>
  );
}


// ---------------------------------------------------------------------------
// Estilos
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  screenBody: { flex: 1, paddingBottom: 0 },
  pageHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: Theme.spacing.sm,
    justifyContent: "space-between",
    marginBottom: Theme.spacing.md,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  headerActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.xs,
  },
  reportBtn: {
    alignItems: "center",
    backgroundColor: Theme.colors.primary,
    borderCurve: "continuous",
    borderRadius: Theme.radius.sm,
    justifyContent: "center",
    minHeight: Theme.touch.minTarget,
    minWidth: Theme.touch.minTarget,
  },
  reportBtnPdf: {
    backgroundColor: Theme.colors.danger,
  },
  reportBtnDisabled: {
    opacity: 0.4,
  },
  reportBtnText: {
    color: Theme.colors.textOnDark,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  countPill: {
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    minWidth: 28,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countText: {
    color: Theme.colors.primary,
    fontFamily: Theme.fonts.bodyBold,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  overline: {
    color: Theme.colors.primary,
  },
  loadingBlock: { flex: 1 },
  list: { flex: 1 },
  listContent: {
    flexGrow: 1,
  },
  listHeaderWrap: {
    marginBottom: Theme.spacing.xs,
  },
  centered: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: Theme.layout.screenGutter,
  },
});
