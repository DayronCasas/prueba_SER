import { useMemo } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";

import {
  AppText,
  CivicScreen,
  IconButton,
  LoadErrorState,
  LoadingBlock,
  useToast,
} from "@/src/components/common";
import { HistorySummaryBar } from "@/src/components/ui/history/history-summary-bar";
import { ProfileAccountActions } from "@/src/components/ui/profile/profile-account-actions";
import { ProfileActionList } from "@/src/components/ui/profile/profile-action-list";
import { ProfileDeleteSheet } from "@/src/components/ui/profile/profile-delete-sheet";
import { ProfileEditSheet } from "@/src/components/ui/profile/profile-edit-sheet";
import { ProfileHeroCard } from "@/src/components/ui/profile/profile-hero-card";
import { ProfileInfoGrid } from "@/src/components/ui/profile/profile-info-grid";
import { ProfileSectionHeader } from "@/src/components/ui/profile/profile-section-header";
import { Theme } from "@/src/constants/theme";
import { useBiometricSetting } from "@/src/hooks/use-biometric-setting";
import { useProfileAccount } from "@/src/hooks/use-profile-account";
import { useTabLayoutInsets } from "@/src/hooks/use-tab-layout-insets";
import type { UserProfileResponse } from "@/src/types";

function formatDate(value?: string) {
  if (!value) return "No registrado";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getFullName(profile: UserProfileResponse | null) {
  return `${profile?.firstName ?? ""} ${profile?.lastName ?? ""}`.trim() || "Ciudadano";
}

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "C";
}

export function ProfileScreen() {
  const { showToast } = useToast();
  const { tabBarHeight } = useTabLayoutInsets();
  const { profile, stats, loading, refreshing, error, handleRefresh, confirmRefresh, edit, remove, confirmLogout } =
    useProfileAccount();
  const { biometricLabel, bioSupported, savedBioDni, isLinkedToCurrent, isAnotherAccountLinked, handleToggleBiometrics } =
    useBiometricSetting(profile?.dni);

  const fullName = useMemo(() => getFullName(profile), [profile]);
  const initial = useMemo(() => getInitial(fullName), [fullName]);
  const listBottomPad = tabBarHeight + Theme.spacing.xl + Theme.spacing.lg;

  const showSoon = () => {
    showToast({ message: "Módulo en preparación.", title: "Próximamente", type: "info" });
  };

  const summaryItems = [
    {
      label: "Reportes",
      value: stats.total,
      color: Theme.colors.primary,
      soft: Theme.colors.primarySoft,
      icon: "layers-outline" as const,
    },
    {
      label: "Activos",
      value: stats.active,
      color: Theme.colors.accentDark,
      soft: Theme.colors.accentSoft,
      icon: "pulse-outline" as const,
    },
    {
      label: "Atendidos",
      value: stats.attended,
      color: Theme.colors.success,
      soft: Theme.colors.successSoft,
      icon: "checkmark-done-outline" as const,
    },
  ];

  const infoItems = [
    { icon: "card-outline" as const, label: "DNI", value: profile?.dni },
    { icon: "call-outline" as const, label: "Teléfono", value: profile?.phone },
    { icon: "mail-outline" as const, label: "Email", value: profile?.email },
    { icon: "calendar-outline" as const, label: "Registrado", value: formatDate(profile?.createdAt) },
  ];

  const securityActions = [
    {
      description: isLinkedToCurrent
        ? `Activado para tu cuenta (${biometricLabel})`
        : isAnotherAccountLinked
        ? `Vinculado a otra cuenta (DNI ${savedBioDni}) — toca para transferir`
        : bioSupported
        ? `Desactivado — toca para vincular con tu ${biometricLabel.toLowerCase()}`
        : "No compatible con este dispositivo",
      icon: biometricLabel.includes("Face") || biometricLabel.toLowerCase().includes("facial")
        ? ("scan-outline" as const)
        : ("finger-print-outline" as const),
      label: `Ingreso con ${biometricLabel}`,
      onPress: handleToggleBiometrics,
    },
  ];

  const supportActions = [
    {
      description: "Datos, seguridad y permisos",
      icon: "settings-outline" as const,
      label: "Configuración",
      onPress: showSoon,
    },
    {
      description: "Canales de atención",
      icon: "help-circle-outline" as const,
      label: "Ayuda y soporte",
      onPress: showSoon,
    },
    {
      description: "Uso de tus datos",
      icon: "document-text-outline" as const,
      label: "Términos y privacidad",
      onPress: showSoon,
    },
  ];

  return (
    <CivicScreen contentStyle={styles.screenShell} scrollable={false}>
      <View style={styles.pageHeader}>
        <View style={styles.headerCopy}>
          <AppText style={styles.overline} variant="overline">
            Cuenta
          </AppText>
          <AppText variant="title">Mi perfil</AppText>
        </View>
        <IconButton accessibilityLabel="Actualizar perfil" icon="refresh" onPress={confirmRefresh} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: listBottomPad }]}
        refreshControl={<RefreshControl onRefresh={handleRefresh} refreshing={refreshing} />}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {loading ? (
          <LoadingBlock rows={5} style={styles.loadingBlock} />
        ) : error ? (
          <LoadErrorState error={error} onRetry={handleRefresh} />
        ) : (
          <>
            <ProfileHeroCard
              dni={profile?.dni}
              initial={initial}
              name={fullName}
              photoUrl={profile?.profilePhotoUrl}
              onEdit={edit.open}
            />

            <HistorySummaryBar items={summaryItems} />

            <ProfileSectionHeader title="Datos personales" />
            <ProfileInfoGrid items={infoItems} />

            <ProfileSectionHeader title="Seguridad y acceso" />
            <ProfileActionList items={securityActions} />

            <ProfileSectionHeader title="Soporte" />
            <ProfileActionList items={supportActions} />

            <ProfileAccountActions onDelete={remove.open} onLogout={confirmLogout} />
          </>
        )}
      </ScrollView>

      <ProfileEditSheet
        saving={edit.saving}
        onChange={edit.change}
        onClose={edit.close}
        onSave={edit.save}
        profile={profile}
        values={edit.values}
        visible={edit.visible}
      />

      <ProfileDeleteSheet
        deleting={remove.deleting}
        onClose={remove.close}
        onConfirm={remove.confirm}
        visible={remove.visible}
      />
    </CivicScreen>
  );
}

const styles = StyleSheet.create({
  screenShell: {
    flex: 1,
    paddingBottom: 0,
  },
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
  overline: {
    color: Theme.colors.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  loadingBlock: {
    marginTop: Theme.spacing.md,
  },
});
