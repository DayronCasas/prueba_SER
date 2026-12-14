import { Ionicons } from "@expo/vector-icons";
import {
  ToastPosition,
  Toasts,
  toast as nativeToast,
} from "@backpackapp-io/react-native-toast";
import { createContext, useCallback, useContext, useMemo } from "react";
import type { PropsWithChildren } from "react";
import { Dimensions, Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

type ToastType = "success" | "error" | "info" | "warning";

type ToastVisual = {
  accent: string;
  badgeBg: string;
  icon: keyof typeof Ionicons.glyphMap;
};

type ToastPayload = {
  title: string;
  message?: string;
  type?: ToastType;
  duration?: number;
  visual?: ToastVisual;
  onPress?: () => void;
};

type ToastContextValue = {
  showToast: (toast: ToastPayload) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_MAX_WIDTH = 360;

const springConfig = {
  damping: 16,
  mass: 0.8,
  stiffness: 220,
};

function resolveToastWidth(explicitWidth?: number) {
  if (explicitWidth && explicitWidth > 0) {
    return explicitWidth;
  }
  const screenWidth = Dimensions.get("window").width;
  return Math.min(screenWidth - 24, TOAST_MAX_WIDTH);
}

/** Inspirado en Sileo: pill blanca, badge circular, sombra de estado, spring suave */
const toastVariants = {
  success: {
    icon: "checkmark" as const,
    accent: Theme.colors.success,
    badgeBg: Theme.colors.successSoft,
    glow: Theme.colors.successGlow,
  },
  error: {
    icon: "close" as const,
    accent: Theme.colors.danger,
    badgeBg: Theme.colors.dangerSoft,
    glow: Theme.colors.dangerGlow,
  },
  info: {
    icon: "information" as const,
    accent: Theme.colors.info,
    badgeBg: Theme.colors.infoSoft,
    glow: Theme.colors.infoGlow,
  },
  warning: {
    icon: "alert" as const,
    accent: Theme.colors.warning,
    badgeBg: Theme.colors.warningSoft,
    glow: Theme.colors.warningGlow,
  },
} as const;

type ToastContentProps = {
  title: string;
  message?: string;
  type: ToastType;
  toastWidth: number;
  visual?: ToastVisual;
};

function ToastContent({ title, message, type, toastWidth, visual }: ToastContentProps) {
  const fallback = toastVariants[type];
  const accent = visual?.accent ?? fallback.accent;
  const badgeBg = visual?.badgeBg ?? fallback.badgeBg;
  const icon = visual?.icon ?? fallback.icon;
  const compact = !message;

  return (
    <Animated.View
      accessibilityRole="alert"
      entering={FadeInDown.springify()
        .damping(springConfig.damping)
        .stiffness(springConfig.stiffness)
        .mass(springConfig.mass)}
      style={[
        styles.toast,
        compact ? styles.toastCompact : null,
        {
          shadowColor: accent,
          width: toastWidth,
        },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: badgeBg, borderColor: accent }]}>
        <Ionicons color={accent} name={icon} size={18} />
      </View>

      <View style={styles.copy}>
        <AppText numberOfLines={2} variant="bodyStrong">
          {title}
        </AppText>
        {message ? (
          <AppText numberOfLines={3} style={styles.message} tone="muted" variant="caption">
            {message}
          </AppText>
        ) : null}
      </View>
    </Animated.View>
  );
}

export function ToastProvider({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();

  const showToast = useCallback(
    ({ type = "info", duration = 4500, title, message, visual, onPress }: ToastPayload) => {
      const toastWidth = resolveToastWidth();

      nativeToast(title, {
        animationConfig: springConfig,
        animationType: "spring",
        duration,
        disableShadow: true,
        isSwipeable: true,
        position: ToastPosition.TOP,
        width: toastWidth,
        styles: {
          pressable: styles.toastPressable,
        },
        customToast: (toast) => {
          const content = (
            <ToastContent
              message={message}
              title={title}
              toastWidth={resolveToastWidth(toast.width)}
              type={type}
              visual={visual}
            />
          );
          if (!onPress) return content;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                nativeToast.dismiss(toast.id);
                onPress();
              }}
            >
              {content}
            </Pressable>
          );
        },
      });
    },
    [],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toasts
        defaultDuration={4500}
        defaultPosition={ToastPosition.TOP}
        extraInsets={{ top: Math.max(insets.top, 12) }}
        globalAnimationConfig={springConfig}
        globalAnimationType="spring"
        globalLimit={2}
        overrideDarkMode={false}
      />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast debe usarse dentro de ToastProvider.");
  }

  return context;
}

const styles = StyleSheet.create({
  toastPressable: {
    alignSelf: "center",
    maxWidth: TOAST_MAX_WIDTH,
  },
  toast: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.hairline,
    borderCurve: "continuous",
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 12,
    minHeight: 58,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: Platform.OS === "ios" ? 0.14 : 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
  toastCompact: {
    minHeight: 52,
    paddingVertical: 10,
  },
  badge: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    borderWidth: 1.5,
    flexShrink: 0,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  copy: {
    flex: 1,
    gap: 2,
    justifyContent: "center",
    minWidth: 0,
  },
  message: {
    lineHeight: 18,
    opacity: 0.78,
  },
});
