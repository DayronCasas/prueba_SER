import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import type { TextInputProps, TextInput as TextInputType } from "react-native";
import {
    Pressable,
    StyleSheet,
    TextInput,
    View,
} from "react-native";

import { useAuthFormScroll } from "@/src/components/common/auth-form-scroll-context";
import { AppText } from "@/src/components/common/app-text";
import { Theme } from "@/src/constants/theme";

type TextFieldProps = TextInputProps & {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string;
  helperText?: string;
  showPasswordToggle?: boolean;
  /** Ref al TextInput interno — compatible con React 19 donde ref es prop normal */
  ref?: React.Ref<TextInputType>;
};

export function TextField({
  label,
  icon,
  error,
  helperText,
  style,
  secureTextEntry,
  showPasswordToggle,
  onFocus,
  onBlur,
  blurOnSubmit,
  accessibilityLabel,
  ref,
  ...props
}: TextFieldProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const fieldRef = useRef<View>(null);
  const authScroll = useAuthFormScroll();
  const isPasswordField = Boolean(secureTextEntry && showPasswordToggle);
  const hidden = isPasswordField ? !passwordVisible : secureTextEntry;

  return (
    <View ref={fieldRef} style={styles.field}>
      <AppText style={styles.label} variant="label">
        {label}
      </AppText>
      <View
        style={[
          styles.inputShell,
          focused && !error ? styles.inputShellFocused : null,
          error ? styles.inputShellError : null,
        ]}
      >
        {icon ? (
          <Ionicons
            color={focused ? Theme.colors.primary : Theme.colors.textTertiary}
            name={icon}
            size={20}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          ref={ref}
          accessibilityLabel={accessibilityLabel ?? label}
          autoCapitalize="none"
          blurOnSubmit={blurOnSubmit ?? !isPasswordField}
          placeholderTextColor={Theme.colors.placeholder}
          secureTextEntry={hidden}
          style={[styles.input, style]}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
            requestAnimationFrame(() => {
              authScroll?.scrollFieldIntoView(fieldRef.current);
            });
          }}
          {...props}
        />
        {isPasswordField ? (
          <Pressable
            accessibilityLabel={passwordVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setPasswordVisible((value) => !value)}
            style={styles.toggle}
          >
            <Ionicons
              color={Theme.colors.textSecondary}
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={22}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText accessibilityRole="alert" style={styles.error} tone="danger" variant="caption">
          {error}
        </AppText>
      ) : helperText ? (
        <AppText tone="muted" variant="caption">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Theme.touch.targetGap,
  },
  label: {
    color: Theme.colors.textSecondary,
    letterSpacing: 0.6,
    textTransform: "none",
  },
  inputShell: {
    alignItems: "center",
    backgroundColor: Theme.colors.inputBg,
    borderColor: Theme.colors.inputBorder,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1.5,
    flexDirection: "row",
    minHeight: Theme.touch.minTarget + 4,
    paddingHorizontal: Theme.spacing.md,
  },
  inputShellFocused: {
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.borderFocus,
  },
  inputShellError: {
    backgroundColor: Theme.colors.dangerSoft,
    borderColor: Theme.colors.danger,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    color: Theme.colors.text,
    flex: 1,
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 16,
    lineHeight: 22,
    minHeight: Theme.touch.minTarget,
  },
  toggle: {
    alignItems: "center",
    height: Theme.touch.minTarget,
    justifyContent: "center",
    marginLeft: Theme.spacing.xs,
    width: Theme.touch.minTarget,
  },
  error: {
    lineHeight: 18,
  },
});
