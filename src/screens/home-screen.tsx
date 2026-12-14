import * as Haptics from "expo-haptics";
import { router, type Href } from "expo-router";
import { useCallback, useMemo } from "react";
import { Linking } from "react-native";
import Animated from "react-native-reanimated";

import { PenaltyWarningBanner } from "@/src/components/ui/penalty/penalty-warning-banner";
import { CivicScreen, useToast } from "@/src/components/common";
import { HomeEmergencyList } from "@/src/components/ui/home/home-emergency-list";
import { HomeGuideSteps } from "@/src/components/ui/home/home-guide-steps";
import { HomeSection } from "@/src/components/ui/home/home-section";
import { HomeSosPanel } from "@/src/components/ui/home/home-sos-panel";
import { HomeWelcomeHeader } from "@/src/components/ui/home/home-welcome-header";
import { PanicCountdownModal } from "@/src/components/ui/home/panic-countdown-modal";
import { Motion } from "@/src/constants/motion";
import { Theme } from "@/src/constants/theme";
import { usePenalty } from "@/src/hooks/use-penalty";
import { useNotificationInbox } from "@/src/hooks/use-notification-inbox";
import { usePanicAlert } from "@/src/hooks/use-panic-alert";
import type { UserProfileResponse } from "@/src/types";
import { shouldShowWarning } from "@/src/utils/penalty";

interface HomeScreenProps {
  onEmergencyPress: () => void;
}

const EMERGENCY_LINES = [
  { number: "105", label: "Bomberos", icon: "flame" as const, accent: Theme.colors.danger },
  { number: "106", label: "SAMU", icon: "medical" as const, accent: Theme.colors.success },
  { number: "110", label: "Policía", icon: "shield-checkmark" as const, accent: Theme.colors.primary },
  { number: "119", label: "Serenazgo", icon: "car" as const, accent: Theme.colors.accentDark },
];

const GUIDE_STEPS = [
  {
    icon: "create-outline" as const,
    title: "Cuéntanos qué pasa",
    description: "Elige el tipo de emergencia y describe la situación con claridad.",
  },
  {
    icon: "navigate-outline" as const,
    title: "Enviamos tu ubicación",
    description: "La municipalidad recibe tu alerta y coordina la ayuda adecuada.",
  },
  {
    icon: "chatbubbles-outline" as const,
    title: "Sigue el avance aquí",
    description: "Consulta el estado, historial y chat desde esta misma aplicación.",
  },
];

function getFirstName(profile: UserProfileResponse | null) {
  return profile?.firstName?.trim().split(/\s+/)[0] || "Ciudadano";
}

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "C";
}

export function HomeScreen({ onEmergencyPress }: HomeScreenProps) {
  const { penalty } = usePenalty();
  const { unreadCount } = useNotificationInbox();
  const { showToast } = useToast();
  const {
    profile,
    profileStatus,
    loadProfile,
    refreshing,
    handleRefresh,
    panicCooldown,
    panicModalVisible,
    handlePanicPress,
    handleLockedPanicPress,
    handleCancelPanic,
    handleConfirmPanic,
  } = usePanicAlert();

  const firstName = useMemo(() => getFirstName(profile), [profile]);
  const initial = useMemo(() => getInitial(firstName), [firstName]);

  const callLine = useCallback(
    async (number: string, label: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      try {
        await Linking.openURL(`tel:${number}`);
      } catch {
        showToast({
          message: `Marca ${number} para ${label}.`,
          title: "No se pudo abrir el marcador",
          type: "error",
        });
      }
    },
    [showToast],
  );

  return (
    <CivicScreen onRefresh={handleRefresh} refreshing={refreshing}>
      <Animated.View entering={Motion.screen}>
        <Animated.View entering={Motion.stagger(0)}>
          <HomeWelcomeHeader
            firstName={firstName}
            initial={initial}
            unreadCount={unreadCount}
            status={profileStatus}
            onRetry={loadProfile}
            onNotifications={() => router.push("/notifications" as Href)}
          />
        </Animated.View>

        <Animated.View entering={Motion.stagger(1)}>
          {shouldShowWarning(penalty) ? (
            <PenaltyWarningBanner penalty={penalty} />
          ) : null}
          <HomeSosPanel
            isPanicLocked={panicCooldown.isLocked}
            onEmergencyPress={onEmergencyPress}
            onLockedPanicPress={handleLockedPanicPress}
            onPanicPress={handlePanicPress}
            panicLockTimeRemaining={panicCooldown.formattedTime}
          />
        </Animated.View>

        <Animated.View entering={Motion.stagger(2)}>
          <HomeSection title="Teléfonos de emergencia">
            <HomeEmergencyList lines={EMERGENCY_LINES} onCall={callLine} />
          </HomeSection>
        </Animated.View>

        <Animated.View entering={Motion.stagger(3)}>
          <HomeSection title="Cómo funciona">
            <HomeGuideSteps steps={GUIDE_STEPS} />
          </HomeSection>
        </Animated.View>
      </Animated.View>

      <PanicCountdownModal
        onCancel={handleCancelPanic}
        onConfirm={handleConfirmPanic}
        visible={panicModalVisible}
      />
    </CivicScreen>
  );
}
