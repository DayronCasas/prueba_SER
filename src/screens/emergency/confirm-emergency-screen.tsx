import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";

import { AppButton, AppText, LoadErrorState } from "@/src/components/common";
import {
  EmergencyLocationCard,
  EmergencyReporterCard,
  EmergencyTypeStrip,
} from "@/src/components/ui/emergency/emergency-confirm-panels";
import { EmergencyFlowShell } from "@/src/components/ui/emergency/emergency-flow-shell";
import { EmergencyOptionalBlock } from "@/src/components/ui/emergency/emergency-optional-block";
import { isEmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";
import { useEmergencyReport } from "@/src/hooks/use-emergency-report";
import { useEvidenceCapture } from "@/src/hooks/use-evidence-capture";

function normalizeRouteParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

interface ConfirmProps {
  onCancel: () => void;
}

export default function ConfirmEmergencyScreen({ onCancel }: ConfirmProps) {
  const { type: typeRaw } = useLocalSearchParams<{ type?: string | string[] }>();
  const requestedType = normalizeRouteParam(typeRaw);
  const typeParam = isEmergencyKey(requestedType) ? requestedType : undefined;
  const { localEvidence, isRecording, toggleRecording, pickMedia } = useEvidenceCapture();
  const {
    profile,
    loadingProfile,
    profileError,
    loadProfile,
    coordinates,
    addressText,
    loadingLocation,
    loadLocation,
    description,
    descriptionError,
    changeDescription,
    sendError,
    sending,
    confirmSend,
    readyToSend,
  } = useEmergencyReport(typeParam, localEvidence);

  const fullName = `${profile?.firstName || "—"} ${profile?.lastName || ""}`.trim();

  const footer = (
    <View style={styles.footerCol}>
      <AppButton
        disabled={sending || !coordinates || loadingProfile}
        loading={sending}
        onPress={confirmSend}
        title={loadingProfile ? "Cargando perfil..." : "Enviar alerta ahora"}
        variant="danger"
      />
      <AppButton
        disabled={sending}
        onPress={onCancel}
        title="Cancelar"
        variant="ghost"
      />
    </View>
  );

  return (
    <EmergencyFlowShell currentStep={2} footer={footer} onBack={onCancel}>
      <AppText style={styles.screenTitle} variant="titleSm">
        Confirma y envía
      </AppText>
      <AppText style={styles.screenSubtitle} tone="secondary" variant="body">
        Verifica ubicación y pulsa enviar. Los detalles extra son opcionales.
      </AppText>

      <EmergencyTypeStrip readyToSend={readyToSend} type={typeParam ?? "security"} />

      <EmergencyLocationCard
        address={addressText}
        loading={loadingLocation}
        onRefresh={loadLocation}
        webHint={
          Platform.OS === "web" && !coordinates && !loadingLocation
            ? "Permite la ubicación en el navegador (candado junto a la URL) vía HTTPS."
            : null
        }
      />

      {profileError ? (
        <View style={styles.profileError}>
          <LoadErrorState error={profileError} onRetry={loadProfile} />
        </View>
      ) : (
        <EmergencyReporterCard
          loading={loadingProfile}
          name={fullName}
          phone={profile?.phone || "No registrado"}
        />
      )}

      <EmergencyOptionalBlock
        description={description}
        descriptionError={descriptionError}
        disabled={sending}
        evidence={localEvidence}
        isRecording={isRecording}
        onChangeDescription={changeDescription}
        onPickMedia={pickMedia}
        onToggleRecording={toggleRecording}
      />

      <View style={styles.warningBox}>
        <Ionicons color={Theme.colors.warning} name="alert-circle" size={18} />
        <AppText style={styles.warningText} variant="caption">
          Solo emergencias reales. Alertas falsas tienen consecuencias legales.
        </AppText>
      </View>

      {sendError ? (
        <View style={styles.errorBox}>
          <Ionicons color={Theme.colors.danger} name="close-circle" size={18} />
          <AppText style={styles.errorBoxText} tone="danger" variant="body">
            {sendError}
          </AppText>
        </View>
      ) : null}
    </EmergencyFlowShell>
  );
}

const styles = StyleSheet.create({
  screenTitle: {
    marginBottom: 4,
  },
  screenSubtitle: {
    lineHeight: 22,
    marginBottom: Theme.spacing.md,
  },
  profileError: {
    marginBottom: Theme.spacing.md,
  },
  warningBox: {
    alignItems: "center",
    backgroundColor: Theme.colors.warningSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  warningText: {
    color: Theme.colors.accentText,
    flex: 1,
    lineHeight: 18,
  },
  errorBox: {
    alignItems: "flex-start",
    backgroundColor: Theme.colors.dangerSoft,
    borderColor: Theme.colors.emergencyRing,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    marginBottom: Theme.spacing.md,
    padding: Theme.spacing.md,
  },
  errorBoxText: {
    flex: 1,
    lineHeight: 20,
  },
  footerCol: {
    gap: Theme.spacing.sm,
  },
});
