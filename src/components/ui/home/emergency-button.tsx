import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

const BUTTON_SIZE = 148;
const STAGE_SIZE = Math.ceil(BUTTON_SIZE * 1.46);
const RIPPLE_OFFSETS = [0, 0.33, 0.66] as const;

const pulseEase = Easing.bezier(0.4, 0, 0.2, 1);

type EmergencyButtonProps = {
  onPress: () => void;
  size?: number;
};

function useRippleStyle(wave: SharedValue<number>, offset: number, size: number) {
  return useAnimatedStyle(() => {
    const t = (wave.value + offset) % 1;
    return {
      height: size,
      opacity: interpolate(t, [0, 0.08, 0.65, 1], [0, 0.5, 0.14, 0]),
      transform: [{ scale: interpolate(t, [0, 1], [1, 1.44]) }],
      width: size,
    };
  });
}

export function EmergencyButton({ onPress, size = BUTTON_SIZE }: EmergencyButtonProps) {
  const wave = useSharedValue(0);
  const shine = useSharedValue(0.12);
  const labelPulse = useSharedValue(0);

  useEffect(() => {
    wave.value = withRepeat(
      withTiming(1, { duration: 2600, easing: Easing.linear }),
      -1,
      false,
    );
    shine.value = withRepeat(
      withTiming(0.34, { duration: 1500, easing: pulseEase }),
      -1,
      true,
    );
    labelPulse.value = withRepeat(
      withTiming(1, { duration: 2000, easing: pulseEase }),
      -1,
      true,
    );
  }, [labelPulse, shine, wave]);

  const ripple0 = useRippleStyle(wave, RIPPLE_OFFSETS[0], size);
  const ripple1 = useRippleStyle(wave, RIPPLE_OFFSETS[1], size);
  const ripple2 = useRippleStyle(wave, RIPPLE_OFFSETS[2], size);

  const shineStyle = useAnimatedStyle(() => ({
    opacity: shine.value,
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(labelPulse.value, [0, 0.5, 1], [0.88, 1, 0.88]),
  }));

  const edgeStyle = useAnimatedStyle(() => {
    const t = wave.value % 1;
    return {
      opacity: interpolate(t, [0, 0.1, 0.35, 1], [0.55, 0.35, 0.2, 0.55]),
      transform: [{ scale: interpolate(t, [0, 1], [1, 1.06]) }],
    };
  });

  const handlePress = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    onPress();
  };

  const radius = size / 2;

  return (
    <View style={[styles.stage, { height: STAGE_SIZE, width: STAGE_SIZE }]}>
      {[ripple0, ripple1, ripple2].map((rippleStyle, index) => (
        <Animated.View
          key={index}
          pointerEvents="none"
          style={[styles.ripple, rippleStyle, { borderRadius: radius }]}
        />
      ))}

      <Animated.View
        pointerEvents="none"
        style={[styles.edgePulse, edgeStyle, { borderRadius: radius, height: size, width: size }]}
      />

      <Pressable
        accessibilityHint="Inicia el reporte de emergencia"
        accessibilityLabel="Reportar emergencia"
        accessibilityRole="button"
        onPress={handlePress}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
          { borderRadius: radius, height: size, width: size },
        ]}
      >
        <LinearGradient
          colors={Theme.gradients.emergencyButton}
          end={{ x: 0.5, y: 1 }}
          locations={[0, 0.45, 1]}
          start={{ x: 0.5, y: 0 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        />
        <Animated.View
          style={[styles.highlight, shineStyle, { borderTopLeftRadius: radius, borderTopRightRadius: radius }]}
        />
        <View style={styles.content}>
          <Ionicons color={Theme.colors.textOnDark} name="alert-circle" size={28} />
          <Animated.View style={labelStyle}>
            <AppText style={styles.labelMain} tone="light">
              SOS
            </AppText>
          </Animated.View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: "center",
    justifyContent: "center",
  },
  ripple: {
    backgroundColor: "transparent",
    borderColor: Theme.colors.emergency,
    borderWidth: 2.5,
    position: "absolute",
  },
  edgePulse: {
    backgroundColor: "transparent",
    borderColor: Theme.colors.pulseOnDark,
    borderWidth: 2,
    position: "absolute",
  },
  button: {
    alignItems: "center",
    borderColor: Theme.colors.borderOnDarkStrong,
    borderCurve: "continuous",
    borderWidth: 1.5,
    justifyContent: "center",
    overflow: "hidden",
    zIndex: 1,
  },
  buttonPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.97 }],
  },
  highlight: {
    backgroundColor: Theme.colors.surfaceGlassBright,
    height: "46%",
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  content: {
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
  },
  labelMain: {
    fontFamily: Theme.fonts.displayHeavy,
    fontSize: 26,
    letterSpacing: 3,
    lineHeight: 30,
  },
});
