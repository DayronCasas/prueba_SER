import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { Theme } from "@/src/constants/theme";

type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost" | "danger";
type ButtonTone = "default" | "inverse";

type AppButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: ButtonVariant;
  tone?: ButtonTone;
  /** Botón primario sólido institucional (Theme.colors.primaryDark), sin gradiente */
  solid?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function AppButton({
  title,
  onPress,
  disabled,
  loading,
  icon,
  variant = "primary",
  tone = "default",
  solid = false,
  style,
  accessibilityHint,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const palette = getPalette(variant, tone);
  const useGradient =
    !solid && (variant === "primary" || variant === "accent");

  const content = (
    <>
      {loading ? (
        <ActivityIndicator color={palette.icon} />
      ) : (
        <>
          {icon ? <Ionicons color={palette.icon} name={icon} size={20} /> : null}
          <Text style={[styles.text, palette.text]}>{title}</Text>
        </>
      )}
    </>
  );

  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={loading ? `${title}, cargando` : title}
      accessibilityRole="button"
      accessibilityState={{ busy: !!loading, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pressable,
        palette.outer,
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {useGradient && !isDisabled ? (
        <LinearGradient
          colors={
            variant === "accent" ? Theme.gradients.accent : Theme.gradients.primary
          }
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={[styles.button, styles.gradientFill]}
        >
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.button, palette.container, solid && variant === "primary" ? styles.institutionalFlat : null]}>
          {content}
        </View>
      )}
    </Pressable>
  );
}

function getPalette(variant: ButtonVariant, tone: ButtonTone) {
  if (variant === "accent") {
    return {
      outer: Theme.elevation.sm,
      container: styles.accentFlat,
      text: styles.onGradientText,
      icon: Theme.colors.accentText,
    };
  }

  if (variant === "primary") {
    return {
      outer: Theme.elevation.primaryGlow,
      container: styles.primaryFlat,
      text: styles.onGradientText,
      icon: Theme.colors.textOnDark,
    };
  }

  if (variant === "secondary") {
    return {
      outer: Theme.elevation.sm,
      container: styles.secondary,
      text: tone === "inverse" ? styles.inverseSecondaryText : styles.secondaryText,
      icon: tone === "inverse" ? Theme.colors.textOnDark : Theme.colors.primary,
    };
  }

  if (variant === "outline") {
    return {
      outer: null,
      container: tone === "inverse" ? styles.outlineInverse : styles.outline,
      text: tone === "inverse" ? styles.outlineInverseText : styles.outlineText,
      icon: tone === "inverse" ? Theme.colors.textOnDarkSecondary : Theme.colors.textSecondary,
    };
  }

  if (variant === "danger") {
    return {
      outer: Theme.elevation.emergencyGlow,
      container: styles.dangerFlat,
      text: styles.onGradientText,
      icon: Theme.colors.textOnDark,
    };
  }

  return {
    outer: null,
    container: styles.ghost,
    text: tone === "inverse" ? styles.inverseGhostText : styles.ghostText,
    icon: tone === "inverse" ? Theme.colors.textOnDark : Theme.colors.primary,
  };
}

const styles = StyleSheet.create({
  pressable: {
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    overflow: "hidden",
  },
  button: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    flexDirection: "row",
    gap: Theme.touch.targetGap,
    minHeight: Theme.touch.minTarget,
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.lg,
  },
  gradientFill: {
    width: "100%",
  },
  primaryFlat: {
    backgroundColor: Theme.colors.primary,
  },
  institutionalFlat: {
    backgroundColor: Theme.colors.authDeep,
    minHeight: Theme.touch.minTarget,
  },
  accentFlat: {
    backgroundColor: Theme.colors.accent,
  },
  dangerFlat: {
    backgroundColor: Theme.colors.emergency,
  },
  secondary: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.primaryMuted,
    borderWidth: 1.5,
  },
  outline: {
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderWidth: 1,
  },
  outlineInverse: {
    backgroundColor: Theme.colors.surfaceGlassFaint,
    borderColor: Theme.colors.borderOnDark,
    borderWidth: 1,
  },
  ghost: {
    backgroundColor: "transparent",
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.55,
  },
  text: {
    ...Theme.typography.button,
  },
  onGradientText: {
    color: Theme.colors.textOnDark,
  },
  secondaryText: {
    color: Theme.colors.primary,
  },
  outlineText: {
    color: Theme.colors.textSecondary,
  },
  outlineInverseText: {
    color: Theme.colors.textOnDarkSecondary,
  },
  ghostText: {
    color: Theme.colors.primary,
  },
  inverseGhostText: {
    color: Theme.colors.textOnDark,
  },
  inverseSecondaryText: {
    color: Theme.colors.textOnDark,
  },
});
