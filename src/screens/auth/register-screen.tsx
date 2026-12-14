import { Ionicons } from "@expo/vector-icons";
import { useRef } from "react";
import { Image, Pressable, StyleSheet, TextInput, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AuthBrand } from "@/src/components/ui/auth/auth-brand";
import { AuthKeyboardForm } from "@/src/components/ui/auth/auth-keyboard-form";
import { authFormSheetStyle, authHeroStyle } from "@/src/components/ui/auth/auth-layout-styles";
import { AuthScreenChrome } from "@/src/components/ui/auth/auth-screen-chrome";
import { KeyboardDismissArea } from "@/src/components/ui/auth/keyboard-dismiss-area";
import { StepIndicator } from "@/src/components/ui/auth/step-indicator";
import { AppButton, AppText, SheetHandle, TextField } from "@/src/components/common";
import { Motion } from "@/src/constants/motion";
import { Theme } from "@/src/constants/theme";
import { useCompactScreen } from "@/src/hooks/use-compact-screen";
import { useRegisterForm } from "@/src/hooks/use-register-form";

const STEP_LABELS = ["Identidad", "Datos", "Acceso", "Selfie"];
const TOTAL_STEPS = 4;

type RegisterScreenProps = {
  onBackToLogin: () => void;
};

export function RegisterScreen({ onBackToLogin }: RegisterScreenProps) {
  const insets = useSafeAreaInsets();
  const { isCompactHeight } = useCompactScreen();

  const {
    step,
    form,
    errors,
    feedback,
    loading,
    selfieUri,
    scrollResetKey,
    updateField,
    handleNext,
    handleBack,
    captureSelfie,
    handleRegister,
  } = useRegisterForm(onBackToLogin);

  const lastNamesRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const topBar = (
    <View style={styles.topBar}>
      <Pressable
        accessibilityRole="button"
        hitSlop={12}
        onPress={handleBack}
        style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
      >
        <Ionicons color={Theme.colors.textOnDark} name="arrow-back" size={22} />
        <AppText tone="light" variant="bodyStrong">
          {step === 1 ? "Volver" : "Atrás"}
        </AppText>
      </Pressable>
    </View>
  );

  const heroSection = (
    <Animated.View
      entering={Motion.authHero}
      style={[authHeroStyle.hero, styles.heroCompact, isCompactHeight && styles.heroShort]}
    >
      {topBar}
      <AuthBrand tagline="Registro ciudadano" tone="light" />
      <AppText style={styles.heroTitle} tone="light" variant="heroDisplay">
        Crear cuenta nueva
      </AppText>
      <AppText style={styles.heroSub} tone="lightMuted" variant="lead">
        Completa el formulario y tu selfie. Un administrador habilitará tu cuenta.
      </AppText>
    </Animated.View>
  );

  const stepContent = () => {
    if (step === 1) {
      return (
        <>
          <View style={styles.stepHeader}>
            <AppText variant="titleSm">Identidad</AppText>
            <AppText tone="muted" variant="caption">
              Tu DNI es tu identificador único en el sistema.
            </AppText>
          </View>
          <View style={styles.fields}>
            <TextField
              autoComplete="username"
              autoFocus
              error={errors.dni}
              icon="card-outline"
              inputMode="numeric"
              keyboardType="numeric"
              label="DNI"
              maxLength={8}
              onChangeText={updateField("dni")}
              onSubmitEditing={handleNext}
              placeholder="12345678"
              returnKeyType="next"
              value={form.dni}
            />
          </View>
          <View style={styles.actions}>
            <AppButton onPress={handleNext} title="Continuar" />
          </View>
        </>
      );
    }

    if (step === 2) {
      return (
        <>
          <View style={styles.stepHeader}>
            <AppText variant="titleSm">Datos personales</AppText>
            <AppText tone="muted" variant="caption">
              El correo es opcional, pero te avisaremos cuando aprueben tu cuenta.
            </AppText>
          </View>
          <View style={styles.fields}>
            <TextField
              autoComplete="given-name"
              error={errors.firstName}
              icon="person-outline"
              label="Nombres"
              onChangeText={updateField("firstName")}
              onSubmitEditing={() => lastNamesRef.current?.focus()}
              placeholder="Juan Carlos"
              returnKeyType="next"
              value={form.firstName}
            />
            <TextField
              ref={lastNamesRef}
              autoComplete="family-name"
              error={errors.lastName}
              icon="person-outline"
              label="Apellidos"
              onChangeText={updateField("lastName")}
              onSubmitEditing={() => phoneRef.current?.focus()}
              placeholder="Pérez García"
              returnKeyType="next"
              value={form.lastName}
            />
            <TextField
              ref={phoneRef}
              autoComplete="tel"
              error={errors.phone}
              icon="call-outline"
              keyboardType="phone-pad"
              label="Teléfono (opcional)"
              maxLength={9}
              onChangeText={updateField("phone")}
              onSubmitEditing={() => emailRef.current?.focus()}
              placeholder="987654321"
              returnKeyType="next"
              value={form.phone}
            />
            <TextField
              ref={emailRef}
              autoComplete="email"
              error={errors.email}
              icon="mail-outline"
              keyboardType="email-address"
              label="Correo electrónico (opcional)"
              onChangeText={updateField("email")}
              onSubmitEditing={handleNext}
              placeholder="juan@correo.com"
              returnKeyType="next"
              value={form.email}
            />
          </View>
          <View style={styles.actions}>
            <AppButton onPress={handleNext} title="Continuar" />
          </View>
        </>
      );
    }

    if (step === 3) {
      return (
        <>
          <View style={styles.stepHeader}>
            <AppText variant="titleSm">Crea tu contraseña</AppText>
            <AppText tone="muted" variant="caption">
              Mínimo 6 caracteres. Guárdala en un lugar seguro.
            </AppText>
          </View>
          <View style={styles.fields}>
            <TextField
              autoComplete="new-password"
              error={errors.password}
              icon="lock-closed-outline"
              label="Contraseña"
              onChangeText={updateField("password")}
              onSubmitEditing={() => confirmRef.current?.focus()}
              placeholder="Mínimo 6 caracteres"
              returnKeyType="next"
              secureTextEntry
              showPasswordToggle
              value={form.password}
            />
            <TextField
              ref={confirmRef}
              autoComplete="new-password"
              error={errors.confirmPassword}
              icon="lock-closed-outline"
              label="Confirmar contraseña"
              onChangeText={updateField("confirmPassword")}
              onSubmitEditing={handleNext}
              placeholder="Repite tu contraseña"
              returnKeyType="done"
              secureTextEntry
              showPasswordToggle
              value={form.confirmPassword}
            />
          </View>
          <View style={styles.actions}>
            <AppButton onPress={handleNext} title="Continuar" />
          </View>
        </>
      );
    }

    return (
      <>
        <View style={styles.stepHeader}>
          <AppText variant="titleSm">Prueba facial</AppText>
          <AppText tone="muted" variant="caption">
            Toma una selfie con la cámara frontal. Un administrador comprobará que eres una persona real.
          </AppText>
        </View>
        <View style={styles.selfieBox}>
          {selfieUri ? (
            <Image source={{ uri: selfieUri }} style={styles.selfiePreview} />
          ) : (
            <View style={styles.selfiePlaceholder}>
              <Ionicons color={Theme.colors.primary} name="camera-outline" size={36} />
              <AppText tone="muted" variant="caption">
                Cámara frontal
              </AppText>
            </View>
          )}
          <AppButton
            onPress={captureSelfie}
            title={selfieUri ? "Volver a tomar" : "Tomar selfie"}
            variant="secondary"
          />
        </View>
        <View style={styles.actions}>
          {errors.selfie ? (
            <View style={styles.errorBox}>
              <Ionicons color={Theme.colors.danger} name="alert-circle" size={18} />
              <AppText accessibilityRole="alert" style={styles.errorText} tone="danger" variant="caption">
                {errors.selfie}
              </AppText>
            </View>
          ) : null}
          {feedback ? (
            <View style={styles.errorBox}>
              <Ionicons color={Theme.colors.danger} name="alert-circle" size={18} />
              <AppText accessibilityRole="alert" style={styles.errorText} tone="danger" variant="caption">
                {feedback}
              </AppText>
            </View>
          ) : null}
          <AppButton
            disabled={loading}
            loading={loading}
            onPress={handleRegister}
            title="Enviar solicitud"
            variant="primary"
          />
        </View>
      </>
    );
  };

  return (
    <AuthScreenChrome variant="register">
      <AuthKeyboardForm header={heroSection} scrollResetKey={scrollResetKey}>
        <Animated.View
          entering={Motion.authSheet}
          style={authFormSheetStyle(insets.bottom, { anchored: false })}
        >
          <SheetHandle />

          <StepIndicator
            currentStep={step}
            labels={STEP_LABELS}
            totalSteps={TOTAL_STEPS}
          />

          {stepContent()}

          <KeyboardDismissArea style={styles.loginBlock}>
            <View style={styles.loginDividerRow}>
              <View style={styles.loginDividerLine} />
              <AppText style={styles.loginDividerText} tone="muted" variant="caption">
                ¿Ya tienes cuenta?
              </AppText>
              <View style={styles.loginDividerLine} />
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={onBackToLogin}
              style={({ pressed }) => [styles.loginLink, pressed && styles.loginLinkPressed]}
            >
              <AppText style={styles.loginLinkText} variant="bodyStrong">
                Iniciar sesión
              </AppText>
              <Ionicons color={Theme.colors.primary} name="arrow-forward" size={18} />
            </Pressable>
          </KeyboardDismissArea>
        </Animated.View>
      </AuthKeyboardForm>
    </AuthScreenChrome>
  );
}

const styles = StyleSheet.create({
  heroCompact: {
    paddingBottom: Theme.auth.heroPaddingBottom + Theme.auth.sheetOverlap,
    paddingTop: Theme.spacing.xs,
  },
  heroShort: { paddingBottom: Theme.auth.heroPaddingBottom },
  heroTitle: { marginTop: Theme.spacing.md, maxWidth: 340 },
  heroSub: { lineHeight: 26, maxWidth: 340 },
  topBar: { marginBottom: Theme.spacing.sm },
  backBtn: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    minHeight: 44,
    paddingRight: Theme.spacing.sm,
  },
  backBtnPressed: { opacity: 0.75 },
  stepHeader: { gap: 4, marginBottom: Theme.spacing.md, marginTop: Theme.spacing.sm },
  fields: { gap: Theme.spacing.md },
  actions: { gap: Theme.auth.actionGap, marginTop: Theme.auth.fieldToAction },
  selfieBox: { alignItems: "center", gap: Theme.spacing.md },
  selfiePreview: {
    borderCurve: "continuous",
    borderRadius: 80,
    height: 160,
    width: 160,
  },
  selfiePlaceholder: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: 80,
    gap: 8,
    height: 160,
    justifyContent: "center",
    width: 160,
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
  loginBlock: { gap: Theme.spacing.md, marginTop: Theme.spacing.lg },
  loginDividerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  loginDividerLine: { backgroundColor: Theme.colors.border, flex: 1, height: 1 },
  loginDividerText: { fontSize: 12 },
  loginLink: {
    alignItems: "center",
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
  },
  loginLinkPressed: { backgroundColor: Theme.colors.surfaceSoft, opacity: 0.92 },
  loginLinkText: { color: Theme.colors.primary },
});
