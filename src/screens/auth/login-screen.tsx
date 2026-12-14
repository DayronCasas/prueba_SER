import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRef } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AuthBrand } from "@/src/components/ui/auth/auth-brand";
import { AuthKeyboardForm } from "@/src/components/ui/auth/auth-keyboard-form";
import { authFormSheetStyle, authHeroStyle } from "@/src/components/ui/auth/auth-layout-styles";
import { AuthScreenChrome } from "@/src/components/ui/auth/auth-screen-chrome";
import { KeyboardDismissArea } from "@/src/components/ui/auth/keyboard-dismiss-area";
import { PenaltyBlockedScreen } from "@/src/components/ui/penalty/penalty-blocked-screen";
import { AppButton, AppText, SheetHandle, TextField } from "@/src/components/common";
import { Motion } from "@/src/constants/motion";
import { Theme } from "@/src/constants/theme";
import { useCompactScreen } from "@/src/hooks/use-compact-screen";
import { useLoginForm } from "@/src/hooks/use-login-form";

type LoginScreenProps = { onCreateAccount: () => void };

export function LoginScreen({ onCreateAccount }: LoginScreenProps) {
  const insets = useSafeAreaInsets();
  const { isCompactHeight } = useCompactScreen();

  const {
    dni,
    setDni,
    password,
    setPassword,
    errors,
    setErrors,
    feedback,
    penaltyBlock,
    setPenaltyBlock,
    loading,
    biometricLabel,
    biometricLoading,
    savedBioDni,
    showBiometricButton,
    isDifferentAccount,
    handleBiometricLogin,
    handleLogin,
  } = useLoginForm();

  const passwordRef = useRef<TextInput>(null);

  const hero = (
    <Animated.View
      entering={Motion.authHero}
      style={[authHeroStyle.hero, isCompactHeight && styles.heroCompact]}
    >
      <AuthBrand tagline="Acceso ciudadano" tone="light" />
      <AppText style={styles.heroTitle} tone="light" variant="heroDisplay">
        Bienvenido de vuelta
      </AppText>
      <AppText style={styles.heroSub} tone="lightMuted" variant="lead">
        Ingresa tu DNI y contraseña para reportar emergencias.
      </AppText>
    </Animated.View>
  );

  return (
    <>
      <AuthScreenChrome variant="login">
        <AuthKeyboardForm header={hero}>
          <Animated.View
            entering={Motion.authSheet}
            style={authFormSheetStyle(insets.bottom, { anchored: false })}
          >
            <LinearGradient
              colors={[Theme.colors.authDeep, Theme.colors.primary, Theme.colors.accent]}
              end={{ x: 1, y: 0 }}
              start={{ x: 0, y: 0 }}
              style={styles.cardRim}
            />
            <SheetHandle />

            <KeyboardDismissArea style={styles.formIntro}>
              <AppText style={styles.overline} variant="overline">
                Iniciar sesión
              </AppText>
              <AppText variant="title">Acceso ciudadano</AppText>
              <AppText tone="muted" variant="caption">
                Usa el DNI y contraseña con los que te registraste.
              </AppText>
            </KeyboardDismissArea>

            <View style={styles.fields}>
              <TextField
                autoComplete="username"
                error={errors.dni}
                icon="card-outline"
                inputMode="numeric"
                keyboardType="numeric"
                label="DNI"
                maxLength={8}
                onChangeText={(text) => {
                  setDni(text);
                  if (errors.dni) setErrors((prev) => ({ ...prev, dni: undefined }));
                }}
                onSubmitEditing={() => passwordRef.current?.focus()}
                placeholder="12345678"
                returnKeyType="next"
                value={dni}
              />
              <TextField
                ref={passwordRef}
                autoComplete="current-password"
                error={errors.password}
                icon="lock-closed-outline"
                label="Contraseña"
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                onSubmitEditing={handleLogin}
                placeholder="Mínimo 6 caracteres"
                returnKeyType="done"
                secureTextEntry
                showPasswordToggle
                value={password}
              />
            </View>

            <View style={styles.actions}>
              {feedback ? (
                <View style={styles.errorBox}>
                  <Ionicons color={Theme.colors.danger} name="alert-circle" size={18} />
                  <AppText
                    accessibilityRole="alert"
                    style={styles.errorText}
                    tone="danger"
                    variant="caption"
                  >
                    {feedback}
                  </AppText>
                </View>
              ) : null}

              <AppButton
                disabled={loading || biometricLoading}
                loading={loading}
                onPress={handleLogin}
                solid
                title="Iniciar sesión"
              />

              {showBiometricButton && (
                <Pressable
                  accessibilityRole="button"
                  disabled={loading || biometricLoading}
                  onPress={handleBiometricLogin}
                  style={({ pressed }) => [styles.biometricBtn, pressed && styles.pressed]}
                >
                  <Ionicons
                    color={Theme.colors.primary}
                    name={
                      biometricLabel.includes("Face") || biometricLabel.toLowerCase().includes("facial")
                        ? "scan-outline"
                        : "finger-print-outline"
                    }
                    size={20}
                  />
                  <AppText style={styles.biometricBtnText} variant="bodyStrong">
                    {biometricLoading
                      ? "Verificando..."
                      : savedBioDni && !dni.trim()
                      ? `Ingresar como DNI ${savedBioDni}`
                      : `Ingresar con ${biometricLabel}`}
                  </AppText>
                </Pressable>
              )}

              {isDifferentAccount && (
                <View style={styles.diffAccountBox}>
                  <Ionicons color={Theme.colors.primary} name="shield-outline" size={15} />
                  <AppText style={styles.diffAccountText} tone="muted" variant="caption">
                    La huella en este equipo está asociada a otra cuenta. Ingresa tu contraseña para acceder.
                  </AppText>
                </View>
              )}
            </View>

            <View style={styles.cardFooter}>
              <Ionicons color={Theme.colors.authDeep} name="shield-checkmark" size={16} />
              <AppText style={styles.cardFooterText} tone="muted" variant="caption">
                Municipalidad Provincial de Cañete
              </AppText>
            </View>

            <KeyboardDismissArea style={styles.footer}>
              <AppText tone="muted" variant="caption">
                ¿Primera vez en la app?
              </AppText>
              <Pressable
                accessibilityRole="button"
                onPress={onCreateAccount}
                style={({ pressed }) => [styles.linkBtn, pressed && styles.pressed]}
              >
                <AppText style={styles.linkText} variant="bodyStrong">
                  Crear cuenta ciudadana
                </AppText>
                <Ionicons color={Theme.colors.primary} name="arrow-forward" size={18} />
              </Pressable>
            </KeyboardDismissArea>
          </Animated.View>
        </AuthKeyboardForm>
      </AuthScreenChrome>

      <PenaltyBlockedScreen
        actionLabel="Entendido"
        authError={penaltyBlock}
        onAction={() => setPenaltyBlock(null)}
        visible={penaltyBlock != null}
      />
    </>
  );
}

const styles = StyleSheet.create({
  cardRim: {
    height: 3,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  heroCompact: { paddingBottom: Theme.auth.heroPaddingBottom },
  heroTitle: { marginTop: Theme.spacing.lg, maxWidth: 320 },
  heroSub: { lineHeight: 26, maxWidth: 320 },
  formIntro: { gap: 6, marginBottom: Theme.spacing.md },
  overline: { color: Theme.colors.authDeep },
  fields: { gap: Theme.spacing.md },
  actions: { gap: Theme.auth.actionGap, marginTop: Theme.auth.fieldToAction },
  cardFooter: {
    alignItems: "center",
    borderTopColor: Theme.colors.inputBorder,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
  },
  cardFooterText: {
    fontSize: 12,
    fontWeight: "600",
  },
  errorBox: {
    alignItems: "flex-start",
    backgroundColor: Theme.colors.dangerSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    flexDirection: "row",
    gap: 8,
    padding: Theme.spacing.md,
  },
  errorText: { flex: 1 },
  footer: { alignItems: "center", gap: Theme.spacing.sm, marginTop: Theme.spacing.lg },
  linkBtn: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: Theme.spacing.md,
  },
  linkText: { color: Theme.colors.primary },
  pressed: { opacity: 0.85 },
  biometricBtn: {
    alignItems: "center",
    backgroundColor: Theme.colors.surface,
    borderColor: Theme.colors.inputBorder,
    borderRadius: Theme.radius.md,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  biometricBtnText: {
    color: Theme.colors.primary,
  },
  diffAccountBox: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.sm,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.xs,
  },
  diffAccountText: {
    flex: 1,
    fontSize: 11,
  },
});
