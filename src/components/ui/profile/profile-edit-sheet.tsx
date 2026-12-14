import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton, AppText, TextField } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import type { UserProfileResponse } from "@/src/types";

const PERSON_NAME_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/;
const MIN_PERSON_NAME_LEN = 2;
const MAX_PERSON_NAME_LEN = 60;

export type ProfileFormValues = {
  lastNames: string;
  email: string;
  firstNames: string;
  phone: string;
};

type ProfileEditSheetProps = {
  saving: boolean;
  profile: UserProfileResponse | null;
  visible: boolean;
  onChange: (values: ProfileFormValues) => void;
  onClose: () => void;
  onSave: () => void;
  values: ProfileFormValues;
};

type FieldKey = keyof ProfileFormValues;

function sanitizePersonName(value: string) {
  return value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]/g, "").replace(/\s+/g, " ");
}

function validateField(
  key: FieldKey,
  values: ProfileFormValues,
  options?: { requireFilled?: boolean },
): string | undefined {
  const requireFilled = options?.requireFilled ?? false;
  const value = values[key].trim();

  if (key === "firstNames" || key === "lastNames") {
    const label = key === "firstNames" ? "Los nombres" : "Los apellidos";
    if (!value) {
      return requireFilled ? `${label} son obligatorios.` : undefined;
    }
    if (value.length < MIN_PERSON_NAME_LEN) {
      return `${label} deben tener al menos ${MIN_PERSON_NAME_LEN} caracteres.`;
    }
    if (value.length > MAX_PERSON_NAME_LEN) {
      return `${label} no deben exceder ${MAX_PERSON_NAME_LEN} caracteres.`;
    }
    if (!PERSON_NAME_REGEX.test(value)) {
      return "Solo letras, espacios, guion (-) o apóstrofe (').";
    }
    return undefined;
  }

  if (key === "phone") {
    if (!value) return undefined;
    if (!/^\d{9}$/.test(value)) {
      return "Ingresa un teléfono válido de 9 dígitos.";
    }
    return undefined;
  }

  if (key === "email") {
    if (!value) return undefined;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "Ingresa un email válido.";
    }
    return undefined;
  }

  return undefined;
}

function validateAll(values: ProfileFormValues): Partial<Record<FieldKey, string>> {
  const errors: Partial<Record<FieldKey, string>> = {};
  (Object.keys(values) as FieldKey[]).forEach((key) => {
    const error = validateField(key, values, { requireFilled: true });
    if (error) errors[key] = error;
  });
  return errors;
}

export function ProfileEditSheet({
  saving,
  profile,
  visible,
  onChange,
  onClose,
  onSave,
  values,
}: ProfileEditSheetProps) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});

  useEffect(() => {
    if (!visible) {
      setKeyboardHeight(0);
      setErrors({});
      setTouched({});
      return;
    }

    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  const sheetBottomPad = Math.max(insets.bottom, Theme.spacing.md);
  const scrollBottomPad =
    Theme.spacing.xl +
    (keyboardHeight > 0 ? keyboardHeight + Theme.spacing.lg : Theme.spacing.lg);

  const scrollToEnd = () => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  };

  const updateFieldError = (key: FieldKey, nextValues: ProfileFormValues, isTouched: boolean) => {
    const liveError = validateField(key, nextValues);
    const requiredError = validateField(key, nextValues, { requireFilled: true });
    const shouldShow = liveError ?? (isTouched ? requiredError : undefined);
    setErrors((prev) => ({ ...prev, [key]: shouldShow }));
  };

  const setField = (key: FieldKey, value: string) => {
    const nextValues = { ...values, [key]: value };
    onChange(nextValues);
    updateFieldError(key, nextValues, Boolean(touched[key]));
  };

  const markTouched = (key: FieldKey) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    updateFieldError(key, values, true);
  };

  const handleSave = () => {
    const nextErrors = validateAll(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTouched({ firstNames: true, lastNames: true, phone: true, email: true });
      return;
    }
    onSave();
  };

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  return (
    <Modal animationType="slide" onRequestClose={handleClose} transparent visible={visible}>
      <View style={styles.overlay}>
        <Pressable accessibilityLabel="Cerrar edición" accessibilityRole="button" onPress={handleClose} style={styles.backdrop} />

        <View style={[styles.sheet, { paddingBottom: sheetBottomPad }]}>
          <View style={styles.handle} />

          <AppText variant="titleSm">Editar perfil</AppText>
          <AppText style={styles.subtitle} tone="secondary" variant="caption">
            Actualiza tu información de contacto.
          </AppText>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPad }]}
            keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.field}>
              <AppText style={styles.fieldLabel} variant="label">
                DNI
              </AppText>
              <View style={[styles.readOnlyShell, styles.readOnlyShellMuted]}>
                <Ionicons
                  color={Theme.colors.textTertiary}
                  name="card-outline"
                  size={20}
                  style={styles.fieldIcon}
                />
                <AppText style={styles.readOnlyValue} variant="bodyStrong">
                  {profile?.dni ?? "—"}
                </AppText>
              </View>
              <AppText tone="muted" variant="caption">
                No editable por seguridad.
              </AppText>
            </View>

            <TextField
              autoCapitalize="words"
              editable={!saving}
              error={errors.firstNames}
              icon="person-outline"
              label="Nombres"
              maxLength={MAX_PERSON_NAME_LEN}
              onBlur={() => markTouched("firstNames")}
              onChangeText={(text) => setField("firstNames", sanitizePersonName(text))}
              placeholder="Ej. Juan Carlos"
              returnKeyType="next"
              value={values.firstNames}
            />
            <TextField
              autoCapitalize="words"
              editable={!saving}
              error={errors.lastNames}
              icon="person-outline"
              label="Apellidos"
              maxLength={MAX_PERSON_NAME_LEN}
              onBlur={() => markTouched("lastNames")}
              onChangeText={(text) => setField("lastNames", sanitizePersonName(text))}
              placeholder="Ej. Pérez García"
              returnKeyType="next"
              value={values.lastNames}
            />
            <TextField
              editable={!saving}
              error={errors.phone}
              helperText={!errors.phone ? "Opcional. 9 dígitos sin espacios." : undefined}
              icon="call-outline"
              keyboardType="phone-pad"
              label="Teléfono"
              maxLength={9}
              onBlur={() => markTouched("phone")}
              onChangeText={(text) => setField("phone", text.replace(/\D/g, ""))}
              placeholder="987654321"
              returnKeyType="next"
              textContentType="telephoneNumber"
              value={values.phone}
            />
            <TextField
              autoCapitalize="none"
              editable={!saving}
              error={errors.email}
              icon="mail-outline"
              keyboardType="email-address"
              label="Email"
              onBlur={() => markTouched("email")}
              onChangeText={(text) => setField("email", text)}
              onFocus={scrollToEnd}
              placeholder="juan.perez@email.com"
              returnKeyType="done"
              textContentType="emailAddress"
              value={values.email}
            />

            <View style={styles.actions}>
              <AppButton
                onPress={handleClose}
                style={styles.btnFlex}
                title="Cancelar"
                variant="outline"
              />
              <AppButton
                disabled={saving}
                loading={saving}
                onPress={handleSave}
                style={styles.btnFlex}
                title="Guardar"
                variant="primary"
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Theme.colors.overlay,
  },
  sheet: {
    backgroundColor: Theme.colors.surface,
    borderTopLeftRadius: Theme.radius.xl,
    borderTopRightRadius: Theme.radius.xl,
    maxHeight: "92%",
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.sm,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: Theme.colors.border,
    borderRadius: Theme.radius.full,
    height: 4,
    marginBottom: Theme.spacing.sm,
    width: 40,
  },
  subtitle: {
    lineHeight: 18,
    marginBottom: Theme.spacing.md,
  },
  scrollContent: {
    gap: Theme.spacing.md,
  },
  field: {
    gap: Theme.touch.targetGap,
  },
  fieldLabel: {
    color: Theme.colors.textSecondary,
    letterSpacing: 0.6,
  },
  readOnlyShell: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1.5,
    flexDirection: "row",
    minHeight: Theme.touch.minTarget + 4,
    paddingHorizontal: Theme.spacing.md,
  },
  readOnlyShellMuted: {
    backgroundColor: Theme.colors.surfaceMuted,
  },
  fieldIcon: {
    marginRight: 10,
  },
  readOnlyValue: {
    color: Theme.colors.text,
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
  },
  actions: {
    borderTopColor: Theme.colors.surfaceMuted,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.lg,
    paddingTop: Theme.spacing.lg,
  },
  btnFlex: {
    flex: 1,
  },
});
