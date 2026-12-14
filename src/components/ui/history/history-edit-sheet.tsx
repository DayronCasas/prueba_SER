import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton, AppText } from "@/src/components/common";
import { EmergencyTypeIcon } from "@/src/components/ui/emergency/emergency-type-icon";
import { EMERGENCY_CONFIG, EMERGENCY_KEYS, type EmergencyKey } from "@/src/constants/emergency-config";
import { Theme } from "@/src/constants/theme";

type HistoryEditSheetProps = {
  refreshingLocation: boolean;
  description: string;
  descriptionError: string | null;
  address: string;
  saving: boolean;
  type: EmergencyKey;
  visible: boolean;
  onChangeDescription: (text: string) => void;
  onClose: () => void;
  onRefreshLocation: () => void;
  onSave: () => void;
  onSelectType: (type: EmergencyKey) => void;
};

export function HistoryEditSheet({
  refreshingLocation,
  description,
  descriptionError,
  address,
  saving,
  type,
  visible,
  onChangeDescription,
  onClose,
  onRefreshLocation,
  onSave,
  onSelectType,
}: HistoryEditSheetProps) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (!visible) {
      setKeyboardHeight(0);
      return;
    }

    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  const sheetBottomPad =
    Math.max(insets.bottom, Theme.spacing.md) +
    (keyboardHeight > 0 ? Math.max(0, keyboardHeight - insets.bottom) : 0);

  const scrollToDescription = () => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  };

  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Cerrar edición"
          accessibilityRole="button"
          onPress={() => {
            Keyboard.dismiss();
            onClose();
          }}
          style={styles.backdrop}
        />

        <View style={[styles.sheet, { paddingBottom: sheetBottomPad }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <AppText variant="titleSm">Editar alerta</AppText>
              <AppText tone="secondary" variant="caption">
                Ventana de 1 minuto tras el envío
              </AppText>
            </View>
            <Pressable
              accessibilityLabel="Cerrar"
              accessibilityRole="button"
              onPress={() => {
                Keyboard.dismiss();
                onClose();
              }}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Ionicons color={Theme.colors.textSecondary} name="close" size={18} />
            </Pressable>
          </View>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <AppText style={styles.label} tone="muted" variant="caption">
              TIPO
            </AppText>
            <View style={styles.typeRow}>
              {EMERGENCY_KEYS.filter((key) => key !== "panic").map((key) => {
                const config = EMERGENCY_CONFIG[key];
                const selected = type === key;
                return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected, disabled: saving }}
                    disabled={saving}
                    key={key}
                    onPress={() => onSelectType(key)}
                    style={[
                      styles.typeChip,
                      selected && { backgroundColor: config.bgColor, borderColor: config.color },
                    ]}
                  >
                    <EmergencyTypeIcon
                      color={selected ? config.color : Theme.colors.textTertiary}
                      size={16}
                      type={key}
                    />
                    <AppText
                      numberOfLines={1}
                      style={selected ? { color: config.color } : undefined}
                      variant="caption"
                    >
                      {config.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <AppText style={styles.label} tone="muted" variant="caption">
              UBICACIÓN
            </AppText>
            <View style={styles.locationBox}>
              <Ionicons color={Theme.colors.primary} name="location-outline" size={17} />
              <AppText numberOfLines={2} style={styles.locationText} variant="caption">
                {address || "Sin ubicación"}
              </AppText>
              <Pressable
                accessibilityLabel="Actualizar ubicación"
                accessibilityRole="button"
                disabled={refreshingLocation || saving}
                onPress={onRefreshLocation}
                style={({ pressed }) => [styles.refreshBtn, pressed && styles.pressed]}
              >
                {refreshingLocation ? (
                  <ActivityIndicator color={Theme.colors.primary} size="small" />
                ) : (
                  <Ionicons color={Theme.colors.primary} name="refresh" size={15} />
                )}
              </Pressable>
            </View>

            <AppText style={styles.label} tone="muted" variant="caption">
              DESCRIPCIÓN
            </AppText>
            <TextInput
              editable={!saving}
              maxLength={300}
              multiline
              onChangeText={onChangeDescription}
              onFocus={scrollToDescription}
              placeholder="Describe brevemente la situación..."
              placeholderTextColor={Theme.colors.placeholder}
              style={[styles.input, descriptionError ? styles.inputError : null]}
              textAlignVertical="top"
              value={description}
            />
            {descriptionError ? (
              <AppText tone="danger" variant="caption">
                {descriptionError}
              </AppText>
            ) : (
              <AppText style={styles.counter} tone="muted" variant="caption">
                {description.length}/300
              </AppText>
            )}
          </ScrollView>

          <View style={styles.actions}>
            <AppButton onPress={onClose} style={styles.btnFlex} title="Cerrar" variant="outline" />
            <AppButton
              disabled={saving}
              loading={saving}
              onPress={onSave}
              style={styles.btnFlex}
              title="Guardar"
              variant="primary"
            />
          </View>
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
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: Theme.spacing.sm,
    justifyContent: "space-between",
    marginBottom: Theme.spacing.sm,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  closeBtn: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    width: Theme.touch.minTarget,
  },
  scrollContent: {
    gap: Theme.spacing.xs,
    paddingBottom: Theme.spacing.sm,
  },
  label: {
    letterSpacing: 0.4,
    marginTop: Theme.spacing.xs,
  },
  typeRow: {
    flexDirection: "row",
    gap: Theme.spacing.xs,
  },
  typeChip: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    flex: 1,
    gap: 4,
    minHeight: 56,
    paddingHorizontal: 4,
    paddingVertical: Theme.spacing.xs,
  },
  locationBox: {
    alignItems: "center",
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: Theme.spacing.xs,
    padding: Theme.spacing.sm,
  },
  locationText: {
    flex: 1,
    lineHeight: 18,
  },
  refreshBtn: {
    alignItems: "center",
    backgroundColor: Theme.colors.primarySoft,
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    width: Theme.touch.minTarget,
  },
  input: {
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    color: Theme.colors.text,
    fontFamily: Theme.fonts.body,
    fontSize: Theme.accessibility.minBodySize,
    lineHeight: 22,
    maxHeight: 120,
    minHeight: 96,
    padding: Theme.spacing.sm,
  },
  inputError: {
    borderColor: Theme.colors.danger,
  },
  counter: {
    textAlign: "right",
  },
  actions: {
    borderTopColor: Theme.colors.surfaceMuted,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: Theme.spacing.sm,
    paddingTop: Theme.spacing.sm,
  },
  btnFlex: {
    flex: 1,
  },
  pressed: {
    opacity: 0.88,
  },
});
