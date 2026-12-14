import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View, Platform } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";

type ChatComposerProps = {
  bottomInset?: number;
  error: string | null;
  onCamera: () => void;
  onChangeText: (text: string) => void;
  onGallery: () => void;
  onSend: () => void;
  value: string;
};

export function ChatComposer({
  bottomInset = 0,
  error,
  onCamera,
  onChangeText,
  onGallery,
  onSend,
  value,
}: ChatComposerProps) {
  const canSend = value.trim().length > 0;

  return (
    <View style={[styles.root, { paddingBottom: bottomInset }]}>
      {error ? (
        <AppText style={styles.error} tone="danger" variant="caption">
          {error}
        </AppText>
      ) : null}

      <View style={styles.bar}>
        <TextInput
          accessibilityLabel="Escribe un mensaje"
          maxLength={300}
          multiline
          onChangeText={onChangeText}
          onSubmitEditing={onSend}
          placeholder="Mensaje..."
          placeholderTextColor={Theme.colors.placeholder}
          returnKeyType="send"
          style={[styles.input, error ? styles.inputError : null]}
          value={value}
        />

        <View style={styles.actions}>
          <Pressable
            accessibilityLabel="Abrir galería"
            accessibilityRole="button"
            onPress={onGallery}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Ionicons color={Theme.colors.textSecondary} name="images-outline" size={20} />
          </Pressable>

          <Pressable
            accessibilityLabel="Abrir cámara"
            accessibilityRole="button"
            onPress={onCamera}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Ionicons color={Theme.colors.textSecondary} name="camera-outline" size={20} />
          </Pressable>

          <Pressable
            accessibilityLabel="Enviar mensaje"
            accessibilityRole="button"
            disabled={!canSend}
            onPress={onSend}
            style={({ pressed }) => [
              styles.sendBtn,
              canSend ? styles.sendBtnActive : styles.sendBtnDisabled,
              pressed && canSend ? styles.pressed : null,
            ]}
          >
            <Ionicons
              color={canSend ? Theme.colors.textOnDark : Theme.colors.placeholder}
              name="arrow-up"
              size={18}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: Theme.colors.surface,
    borderTopColor: Theme.colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 4,
    paddingHorizontal: Theme.layout.screenGutter,
    paddingTop: 8,
  },
  error: {
    paddingHorizontal: Theme.spacing.xs,
  },
  bar: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: Theme.spacing.xs,
  },
  input: {
    backgroundColor: Theme.colors.surfaceSoft,
    borderColor: Theme.colors.border,
    borderCurve: "continuous",
    borderRadius: Theme.touch.minTarget / 2,
    borderWidth: StyleSheet.hairlineWidth,
    color: Theme.colors.text,
    flex: 1,
    fontFamily: Theme.fonts.body,
    fontSize: Theme.accessibility.minBodySize,
    lineHeight: 22,
    maxHeight: 100,
    minHeight: Theme.touch.minTarget,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 11 : 9,
  },
  inputError: {
    borderColor: Theme.colors.danger,
  },
  actions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
  },
  actionBtn: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    width: Theme.touch.minTarget,
  },
  sendBtn: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: Theme.radius.full,
    height: Theme.touch.minTarget,
    justifyContent: "center",
    width: Theme.touch.minTarget,
  },
  sendBtnActive: {
    backgroundColor: Theme.colors.primary,
  },
  sendBtnDisabled: {
    backgroundColor: Theme.colors.surfaceMuted,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
});
