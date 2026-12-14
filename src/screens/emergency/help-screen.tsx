import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { AppButton, AppText } from "@/src/components/common";
import { EmergencyFlowShell } from "@/src/components/ui/emergency/emergency-flow-shell";
import { EmergencyTypeOption } from "@/src/components/ui/emergency/emergency-type-option";
import type { EmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";

type StandardEmergencyKey = Exclude<EmergencyKey, "panic">;

const TYPE_DESCRIPTIONS: Record<StandardEmergencyKey, string> = {
  security: "Robo, violencia o situación de riesgo",
  health: "Accidente, enfermedad o urgencia médica",
  fire: "Fuego, humo o escape de gas",
};

const STANDARD_EMERGENCY_KEYS: StandardEmergencyKey[] = ["security", "health", "fire"];

export default function HelpScreen({
  onContinue,
  onCancel,
}: {
  onContinue?: (type: EmergencyKey) => void;
  onCancel?: () => void;
}) {
  const [selected, setSelected] = useState<EmergencyKey | null>(null);

  const handleSelect = (type: EmergencyKey) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setSelected(type);
  };

  const handleContinue = () => {
    if (!selected) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onContinue?.(selected);
  };

  const footer = (
    <View style={styles.footerRow}>
      <AppButton onPress={() => onCancel?.()} style={styles.btnFlex} title="Cancelar" variant="outline" />
      <AppButton
        disabled={!selected}
        onPress={handleContinue}
        style={styles.btnFlex}
        title="Continuar"
        variant="primary"
      />
    </View>
  );

  return (
    <EmergencyFlowShell currentStep={1} footer={footer} onBack={() => onCancel?.()}>
      <Animated.View entering={FadeInDown.duration(Theme.motion.normal)} style={styles.intro}>
        <AppText variant="title">¿Qué tipo de ayuda necesitas?</AppText>
        <AppText tone="secondary" variant="body">
          Elige la opción más cercana. En el siguiente paso confirmarás tu ubicación y datos.
        </AppText>
      </Animated.View>

      <View style={styles.options}>
        {STANDARD_EMERGENCY_KEYS.map((type, index) => (
          <Animated.View entering={FadeInDown.delay(Theme.motion.stagger + index * 50).duration(Theme.motion.normal)} key={type}>
            <EmergencyTypeOption
              description={TYPE_DESCRIPTIONS[type]}
              onPress={() => handleSelect(type)}
              selected={selected === type}
              type={type}
            />
          </Animated.View>
        ))}
      </View>
    </EmergencyFlowShell>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.lg,
  },
  options: {
    gap: Theme.spacing.sm,
  },
  footerRow: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
  },
  btnFlex: {
    flex: 1,
  },
});
